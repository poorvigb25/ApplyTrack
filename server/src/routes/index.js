const router = require('express').Router();
const rateLimit = require('express-rate-limit');
const auth = require('../middleware/auth');
const authCtrl = require('../controllers/auth');
const apps = require('../controllers/applications');
const dashboard = require('../controllers/dashboard');

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many attempts. Try again in a few minutes.' },
});

router.get('/health', (req, res) => res.json({ success: true, data: { status: 'ok' } }));

router.post('/auth/register', authLimiter, authCtrl.register);
router.post('/auth/login', authLimiter, authCtrl.login);
router.post('/auth/logout', authCtrl.logout);
router.get('/auth/me', auth, authCtrl.me);

router.get('/dashboard', auth, dashboard.summary);
router.get('/schedule', auth, apps.schedule);

router.use('/applications', auth);
router.route('/applications').get(apps.list).post(apps.create);
router.get('/applications/board', apps.board);
router.route('/applications/:id').get(apps.get).patch(apps.update).delete(apps.remove);

module.exports = router;
