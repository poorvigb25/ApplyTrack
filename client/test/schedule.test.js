import test from 'node:test';
import assert from 'node:assert/strict';
import {
  filterScheduleEvents,
  groupScheduleEvents,
  prepareScheduleEvents,
  summarizeScheduleEvents,
} from '../src/services/schedule.js';

test('date-only deadlines remain due through the end of the local day', () => {
  const [event] = prepareScheduleEvents([{
    id: 'deadline-1',
    type: 'deadline',
    scheduledAt: '2026-03-04',
    dateOnly: true,
    status: 'Applied',
  }], new Date(2026, 2, 4, 12));

  assert.equal(event.dueAt.getFullYear(), 2026);
  assert.equal(event.dueAt.getMonth(), 2);
  assert.equal(event.dueAt.getDate(), 4);
  assert.equal(event.dueAt.getHours(), 23);
  assert.equal(event.dueAt.getMinutes(), 59);
  assert.equal(event.dueAt.getSeconds(), 59);
  assert.equal(event.overdue, false);
  assert.equal(
    prepareScheduleEvents([{
      id: 'deadline-1',
      type: 'deadline',
      scheduledAt: '2026-03-04',
      dateOnly: true,
      status: 'Applied',
    }], new Date(2026, 2, 5, 0)).at(0).overdue,
    true
  );
});

test('timezone-aware events preserve their instant and use local date grouping', () => {
  const scheduledAt = '2026-06-10T23:30:00-04:00';
  const [event] = prepareScheduleEvents([{
    id: 'interview-1',
    type: 'interview',
    scheduledAt,
    dateOnly: false,
    status: 'Interview',
  }], new Date(2026, 0, 1));

  assert.equal(event.dueAt.getTime(), Date.parse(scheduledAt));
  assert.equal(event.dayKey, [
    event.dueAt.getFullYear(),
    String(event.dueAt.getMonth() + 1).padStart(2, '0'),
    String(event.dueAt.getDate()).padStart(2, '0'),
  ].join('-'));
});

test('overdue classification excludes closed application statuses', () => {
  const events = ['Accepted', 'Rejected', 'Withdrawn', 'Offered'].map((status) => ({
    id: status,
    type: 'deadline',
    scheduledAt: '2026-03-03',
    dateOnly: true,
    status,
  }));
  const prepared = prepareScheduleEvents(events, new Date(2026, 2, 4, 0));

  assert.deepEqual(prepared.map((event) => event.overdue), [false, false, false, true]);
  assert.equal(summarizeScheduleEvents(prepared, new Date(2026, 2, 4, 0)).overdue, 1);
});

test('filters by event type and period, and groups visible events chronologically', () => {
  const now = new Date(2026, 0, 10, 12);
  const prepared = prepareScheduleEvents([
    { id: 'later', type: 'interview', scheduledAt: new Date(2026, 0, 13, 10).toISOString(), dateOnly: false, status: 'Interview' },
    { id: 'past', type: 'deadline', scheduledAt: '2026-01-09', dateOnly: true, status: 'Applied' },
    { id: 'today', type: 'assessment', scheduledAt: new Date(2026, 0, 10, 18).toISOString(), dateOnly: false, status: 'Assessment' },
    { id: 'far', type: 'interview', scheduledAt: new Date(2026, 2, 1, 10).toISOString(), dateOnly: false, status: 'Interview' },
  ], now);

  const visible = filterScheduleEvents(prepared, { eventType: 'interview', period: 'next30' }, now);
  assert.deepEqual(visible.map((event) => event.id), ['later']);
  assert.deepEqual(groupScheduleEvents(visible, now).map((group) => group.events.map((event) => event.id)), [['later']]);
  assert.deepEqual(summarizeScheduleEvents(prepared, now), { today: 1, upcoming: 2, overdue: 1 });
});
