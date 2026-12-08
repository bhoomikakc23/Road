const mongoose = require('mongoose');
const careerOptionSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, unique: true },
  description: { type: String, default: '' }
}, { timestamps: true, collection: 'careerOptions' });
module.exports = mongoose.model('CareerOption', careerOptionSchema);
