const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');

exports.loginPage = (req, res) => res.render('admin/login', { title: 'Admin Login', error: null });

exports.login = async (req, res, next) => {
  try {
    const email = String(req.body.email || '').toLowerCase().trim();
    const password = String(req.body.password || '');
    const admin = email && password ? await Admin.findOne({ email }) : null;
    const ok = admin && await bcrypt.compare(password, admin.passwordHash);
    if (!ok) return res.status(401).render('admin/login', { title: 'Admin Login', error: 'Invalid email or password.' });
    const token = jwt.sign({ id: admin._id }, process.env.JWT_SECRET, { expiresIn: '8h' });
    res.cookie('token', token, { httpOnly: true, sameSite: 'strict', secure: process.env.NODE_ENV === 'production', maxAge: 8 * 3600 * 1000 });
    res.redirect('/admin');
  } catch (e) { next(e); }
};

exports.logout = (req, res) => { res.clearCookie('token'); res.redirect('/admin/login'); };
