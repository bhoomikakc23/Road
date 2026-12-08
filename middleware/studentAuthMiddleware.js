
const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Protect student pages
exports.requireStudent = async (req, res, next) => {
  try {
    const token = req.cookies.studentToken;

    if (!token) {
      return res.redirect('/student/login');
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (decoded.role !== 'student') {
      return res.redirect('/student/login');
    }

    const student = await User.findById(decoded.id);

    if (!student || student.role !== 'student') {
      return res.redirect('/student/login');
    }

    req.student = student;
    res.locals.student = student;

    next();

  } catch (error) {
    res.clearCookie('studentToken', {
      httpOnly: true,
      sameSite: 'strict',
      secure: process.env.NODE_ENV === 'production'
    });

    return res.redirect('/student/login');
  }
};
