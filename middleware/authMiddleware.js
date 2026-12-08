const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');

exports.protect = async (req, res, next) => {
  try {
    const token = req.cookies && req.cookies.token;
    if (!token) return res.redirect('/admin/login');
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const admin = await Admin.findById(decoded.id).select('-passwordHash');
    if (!admin) throw new Error('no admin');
    req.admin = admin;
    res.locals.admin = admin;
    next();
  } catch (e) {
    res.clearCookie('token');
    res.redirect('/admin/login');
  }
};
