
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Display student registration page
exports.registerPage = (req, res) => {
  res.render('student/register', {
    title: 'Student Registration',
    error: null
  });
};

// Display student login page
exports.loginPage = (req, res) => {
  res.render('student/login', {
    title: 'Student Login',
    error: null
  });
};

// Student registration
exports.register = async (req, res, next) => {
  try {
    const name = String(req.body.name || '').trim();
    const email = String(req.body.email || '').toLowerCase().trim();
    const password = String(req.body.password || '');
    const confirmPassword = String(req.body.confirmPassword || '');

    if (!name || !email || !password || !confirmPassword) {
      return res.status(400).render('student/register', {
        title: 'Student Registration',
        error: 'Please fill in all fields.'
      });
    }

    if (name.length > 80 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).render('student/register', {
        title: 'Student Registration',
        error: 'Please enter a valid name and email address.'
      });
    }

    if (password.length < 8 || password.length > 128) {
      return res.status(400).render('student/register', {
        title: 'Student Registration',
        error: 'Password must be between 8 and 128 characters.'
      });
    }

    if (password !== confirmPassword) {
      return res.status(400).render('student/register', {
        title: 'Student Registration',
        error: 'Passwords do not match.'
      });
    }

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(409).render('student/register', {
        title: 'Student Registration',
        error: 'An account with this email already exists.'
      });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const user = await User.create({
      name,
      email,
      passwordHash,
      role: 'student'
    });

    const token = jwt.sign(
      { id: user._id.toString(), role: 'student' },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.cookie('studentToken', token, {
      httpOnly: true,
      sameSite: 'strict',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 7 * 24 * 60 * 60 * 1000
    });

    res.redirect('/student/dashboard');

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).render('student/register', {
        title: 'Student Registration',
        error: 'An account with this email already exists.'
      });
    }
    next(error);
  }
};

// Student login
exports.login = async (req, res, next) => {
  try {
    const email = String(req.body.email || '').toLowerCase().trim();
    const password = String(req.body.password || '');

    const user = email && password
      ? await User.findOne({ email }).select('+passwordHash')
      : null;

    const valid = user && await bcrypt.compare(
      password,
      user.passwordHash
    );

    if (!valid || user.role !== 'student') {
      return res.status(401).render('student/login', {
        title: 'Student Login',
        error: 'Invalid email or password.'
      });
    }

    const token = jwt.sign(
      { id: user._id.toString(), role: 'student' },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.cookie('studentToken', token, {
      httpOnly: true,
      sameSite: 'strict',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 7 * 24 * 60 * 60 * 1000
    });

    res.redirect('/student/dashboard');

  } catch (error) {
    next(error);
  }
};

// Student logout
exports.logout = (req, res) => {
  res.clearCookie('studentToken', {
    httpOnly: true,
    sameSite: 'strict',
    secure: process.env.NODE_ENV === 'production'
  });

  res.redirect('/student/login');
};
