
const router = require('express').Router();
const rateLimit = require('express-rate-limit');

const studentAuth = require('../controllers/studentAuthController');
const {
  requireStudent
} = require('../middleware/studentAuthMiddleware');

const roadmapController = require('../controllers/studentRoadmapController');

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: 'Too many login attempts. Please try again later.'
});

// ======================================
// STUDENT REGISTRATION
// ======================================

router.get('/register', studentAuth.registerPage);
router.post('/register', loginLimiter, studentAuth.register);

// ======================================
// STUDENT LOGIN
// ======================================

router.get('/login', studentAuth.loginPage);
router.post('/login', loginLimiter, studentAuth.login);

// ======================================
// STUDENT LOGOUT
// ======================================

router.post('/logout', requireStudent, studentAuth.logout);

// ======================================
// COURSE-BASED ROADMAP
// ======================================

router.get(
  '/roadmap/course',
  requireStudent,
  roadmapController.courseSelection
);

router.post(
  '/roadmap/course/generate',
  requireStudent,
  roadmapController.generateCourseRoadmap
);

// ======================================
// MY SAVED ROADMAPS
// ======================================

router.get(
  '/my-roadmaps',
  requireStudent,
  roadmapController.myRoadmaps
);

router.get(
  '/my-roadmaps/:id',
  requireStudent,
  roadmapController.viewSavedRoadmap
);

router.post(
  '/my-roadmaps/:id/delete',
  requireStudent,
  roadmapController.deleteSavedRoadmap
);

// ======================================
// STUDENT DASHBOARD
// ======================================

router.get('/dashboard', requireStudent, (req, res) => {
  res.render('student/dashboard', {
    title: 'Student Dashboard',
    student: req.student
  });
});

module.exports = router;
