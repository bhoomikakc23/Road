const router = require('express').Router();
const rateLimit = require('express-rate-limit');
const auth = require('../controllers/authController');
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 10, standardHeaders: true, legacyHeaders: false,
  handler: (req, res) => res.status(429).render('admin/login', { title: 'Admin Login', error: 'Too many attempts. Try again in 15 minutes.' }) });
router.get('/login', auth.loginPage);
router.post('/login', limiter, auth.login);
router.post('/logout', auth.logout);
module.exports = router;
