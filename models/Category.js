const mongoose = require('mongoose');
const categorySchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  slug: { type: String, required: true, unique: true },
  educationLevel: { type: String, enum: ['After 10th', 'After 12th'], required: true },
  description: { type: String, default: '' },
  order: { type: Number, default: 0 }
}, { timestamps: true, collection: 'courseCategories' });
module.exports = mongoose.model('Category', categorySchema);
