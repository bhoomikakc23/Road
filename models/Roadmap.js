const mongoose = require('mongoose');
const stepSchema = new mongoose.Schema({
  label: { type: String, required: true, trim: true, maxlength: 120 },
  note: { type: String, default: '', trim: true, maxlength: 500 }
}, { _id: false });

const roadmapSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 150 },
  // Belongs either to one course, or is the default for a category.
  course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', default: null },
  category: { type: String, default: '', trim: true },
  steps: { type: [stepSchema], validate: v => v.length >= 2 },
  isGeneric: { type: Boolean, default: true }
}, { timestamps: true, collection: 'roadmaps' });
module.exports = mongoose.model('Roadmap', roadmapSchema);
