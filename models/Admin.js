const mongoose = require('mongoose');
const adminSchema = new mongoose.Schema({
  name: { type: String, trim: true, default: 'Administrator' },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true }
}, { timestamps: true, collection: 'admins' });
module.exports = mongoose.model('Admin', adminSchema);
