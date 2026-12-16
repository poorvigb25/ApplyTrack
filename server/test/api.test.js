process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'activity-five-test-secret-only';

const assert = require('node:assert/strict');
const { after, before, beforeEach, test } = require('node:test');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const request = require('supertest');
const app = require('../src/app');
const Application = require('../src/models/Application');
const User = require('../src/models/User');

let mongo;
let userSequence = 0;

before(async () => {
  mongo = await MongoMemoryServer.create({ instance: { dbName: 'applytrack_activity5_test' } });
  await mongoose.connect(mongo.getUri());
});

after(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

beforeEach(async () => {
  await Promise.all([Application.deleteMany({}), User.deleteMany({})]);
});

const createUser = async (email) => User.create({
  name: 'Test User',
  email: email || `user-${++userSequence}@example.test`,
  password: await bcrypt.hash('password123', 4),
});

const apiFor = (user) => {
  const cookie = `token=${jwt.sign({ id: user.id }, process.env.JWT_SECRET)}`;
  const send = (method, path) => request(app)[method](path).set('Cookie', cookie);
  return {
    get: (path) => send('get', path),
    post: (path) => send('post', path),
    patch: (path) => send('patch', path),
    delete: (path) => send('delete', path),
  };
};

const createApplication = (userId, index, overrides = {}) => Application.create({
  userId,
  company: `Acme ${String(index).padStart(2, '0')}`,
  role: index % 2 === 0 ? 'Platform Engineer' : 'Product Designer',
  employmentType: index % 2 === 0 ? 'Internship' : 'Part-time',
  status: index % 2 === 0 ? 'Applied' : 'Assessment',
  priority: index % 3 === 0 ? 'High' : 'Medium',
  appliedDate: `2026-01-${String(index + 1).padStart(2, '0')}`,
  ...overrides,
});

test('registers, logs in, rejects invalid credentials, and validates registration input', async () => {
  const agent = request.agent(app);
  const registration = await agent.post('/api/v1/auth/register')
    .send({ name: 'Test User', email: 'new@example.test', password: 'password123' })
    .expect(201);
  assert.equal(registration.body.data.email, 'new@example.test');
  assert.equal(registration.body.data.password, undefined);
  assert.match(registration.headers['set-cookie'][0], /HttpOnly/i);

  const login = await request(app).post('/api/v1/auth/login')
    .send({ email: 'NEW@example.test', password: 'password123' })
    .expect(200);
  assert.equal(login.body.data.email, 'new@example.test');
  await request(app).post('/api/v1/auth/login')
    .send({ email: 'new@example.test', password: 'incorrect-password' })
    .expect(401);
  await request(app).post('/api/v1/auth/register')
    .send({ name: '', email: 'invalid', password: 'short' })
    .expect(400);
});

test('rejects unauthenticated access to protected application, board, schedule, and dashboard endpoints', async () => {
  await request(app).get('/api/v1/applications').expect(401);
  await request(app).get('/api/v1/applications/board').expect(401);
  await request(app).get('/api/v1/schedule').expect(401);
  await request(app).get('/api/v1/dashboard').expect(401);
});

test('rejects malformed JSON and invalid application input', async () => {
  await request(app).post('/api/v1/auth/register')
    .set('Content-Type', 'application/json')
    .send('{"broken":')
    .expect(400);

  const user = await createUser();
  const api = apiFor(user);
  await api.post('/api/v1/applications')
    .send({ company: 'Missing role' })
    .expect(400);
  await api.post('/api/v1/applications')
    .send({ company: 'Bad date', role: 'Engineer', appliedDate: 'not-a-date' })
    .expect(400);
});

test('supports application CRUD and prevents cross-user access', async () => {
  const owner = await createUser();
  const other = await createUser();
  const ownerApi = apiFor(owner);
  const otherApi = apiFor(other);
  const created = await ownerApi.post('/api/v1/applications')
    .send({ company: 'Example Co', role: 'Engineer' })
    .expect(201);
  const id = created.body.data._id;

  assert.equal((await ownerApi.get(`/api/v1/applications/${id}`).expect(200)).body.data.company, 'Example Co');
  assert.equal((await ownerApi.patch(`/api/v1/applications/${id}`).send({ company: 'Updated Co' }).expect(200)).body.data.company, 'Updated Co');
  await ownerApi.delete(`/api/v1/applications/${id}`).expect(200);
  await ownerApi.get(`/api/v1/applications/${id}`).expect(404);

  const protectedApp = await ownerApi.post('/api/v1/applications')
    .send({ company: 'Private Co', role: 'Engineer' })
    .expect(201);
  const dashboard = await ownerApi.get('/api/v1/dashboard').expect(200);
  assert.equal(dashboard.body.data.total, 1);
  const protectedId = protectedApp.body.data._id;
  await otherApi.get(`/api/v1/applications/${protectedId}`).expect(404);
  await otherApi.patch(`/api/v1/applications/${protectedId}`).send({ status: 'Rejected' }).expect(404);
  await otherApi.delete(`/api/v1/applications/${protectedId}`).expect(404);
  assert.equal((await otherApi.get('/api/v1/applications').expect(200)).body.data.length, 0);
  assert.equal((await otherApi.get('/api/v1/applications/board').expect(200)).body.data.length, 0);
  assert.equal((await otherApi.get('/api/v1/schedule').expect(200)).body.data.length, 0);
});

test('searches case-insensitively and combines filters, sorting, and ten-record pagination', async () => {
  const user = await createUser();
  const api = apiFor(user);
  const records = [];
  for (let index = 0; index < 12; index += 1) {
    records.push(await createApplication(user._id, index, index === 1 ? {
      role: 'Senior Engineer',
      status: 'Interview',
      priority: 'High',
      employmentType: 'Full-time',
    } : {}));
  }

  const search = await api.get('/api/v1/applications?search=ENGINEER').expect(200);
  assert.equal(search.body.data.length, 7);
  assert.ok(search.body.data.every((application) => /engineer/i.test(application.role)));

  const combined = await api.get('/api/v1/applications?search=acme%2001&status=Interview&priority=High&employmentType=Full-time').expect(200);
  assert.equal(combined.body.data.length, 1);
  assert.equal(combined.body.data[0]._id, String(records[1]._id));

  const firstPage = await api.get('/api/v1/applications?sortBy=company&sortOrder=asc&page=1').expect(200);
  assert.equal(firstPage.body.data.length, 10);
  assert.equal(firstPage.body.pagination.total, 12);
  assert.equal(firstPage.body.pagination.totalPages, 2);
  assert.equal(firstPage.body.data[0].company, 'Acme 00');
  const secondPage = await api.get('/api/v1/applications?sortBy=company&sortOrder=asc&page=2').expect(200);
  assert.deepEqual(secondPage.body.data.map((application) => application.company), ['Acme 10', 'Acme 11']);
  assert.equal((await api.get('/api/v1/applications/board').expect(200)).body.data.length, 12);

  await api.get('/api/v1/applications?page=0').expect(400);
  await api.get('/api/v1/applications?status=not-a-status').expect(400);
});

test('records status history atomically and avoids duplicates for unchanged concurrent updates', async () => {
  const user = await createUser();
  const api = apiFor(user);
  const application = await createApplication(user._id, 1, { status: 'Applied' });
  const id = application._id;

  const first = await api.patch(`/api/v1/applications/${id}`).send({ status: 'Interview' }).expect(200);
  assert.equal(first.body.data.status, 'Interview');
  assert.equal(first.body.data.statusHistory.length, 1);
  assert.deepEqual(
    [first.body.data.statusHistory[0].previousStatus, first.body.data.statusHistory[0].newStatus],
    ['Applied', 'Interview']
  );
  assert.ok(first.body.data.statusHistory[0].changedAt);

  const concurrent = await Promise.all([
    api.patch(`/api/v1/applications/${id}`).send({ status: 'Offered' }),
    api.patch(`/api/v1/applications/${id}`).send({ status: 'Offered' }),
  ]);
  assert.ok(concurrent.every((response) => response.status === 200));
  const unchanged = await api.patch(`/api/v1/applications/${id}`).send({ status: 'Offered' }).expect(200);
  assert.equal(unchanged.body.data.statusHistory.length, 2);
  assert.deepEqual(
    unchanged.body.data.statusHistory.map((entry) => [entry.previousStatus, entry.newStatus]),
    [['Applied', 'Interview'], ['Interview', 'Offered']]
  );
});

test('adds history to existing records with no stored history array', async () => {
  const user = await createUser();
  const api = apiFor(user);
  const _id = new mongoose.Types.ObjectId();
  await Application.collection.insertOne({
    _id,
    userId: user._id,
    company: 'Legacy Co',
    role: 'Engineer',
    status: 'Applied',
    priority: 'Medium',
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  const updated = await api.patch(`/api/v1/applications/${_id}`).send({ status: 'Assessment' }).expect(200);
  assert.equal(updated.body.data.statusHistory.length, 1);
  assert.equal(updated.body.data.statusHistory[0].previousStatus, 'Applied');
  assert.equal(updated.body.data.statusHistory[0].newStatus, 'Assessment');
});

test('returns all and only the user schedule events without pagination', async () => {
  const user = await createUser();
  const other = await createUser();
  const api = apiFor(user);
  await createApplication(user._id, 1, {
    deadline: '2026-12-20',
    assessmentDate: new Date('2026-12-21T18:30:00.000Z'),
    interviewDate: new Date('2026-12-22T09:00:00.000Z'),
  });
  await createApplication(user._id, 2);
  await createApplication(other._id, 3, { deadline: '2026-12-23' });

  const response = await api.get('/api/v1/schedule').expect(200);
  assert.equal(response.body.data.length, 3);
  assert.deepEqual(response.body.data.map((event) => event.type).sort(), ['assessment', 'deadline', 'interview']);
  const deadline = response.body.data.find((event) => event.type === 'deadline');
  assert.equal(deadline.scheduledAt, '2026-12-20');
  assert.equal(deadline.dateOnly, true);
  assert.ok(response.body.data.every((event) => event.applicationId));
});
