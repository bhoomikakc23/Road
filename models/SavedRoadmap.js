
const mongoose = require('mongoose');

const savedStepSchema = new mongoose.Schema({
  label: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200
  },
  note: {
    type: String,
    default: '',
    trim: true,
    maxlength: 1000
  }
}, { _id: false });

const savedRoadmapSchema = new mongoose.Schema({

  // Student who owns this roadmap
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },

  // Type of roadmap
  type: {
    type: String,
    enum: ['course', 'interest'],
    required: true
  },

  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200
  },

  // Selected course, if course-based
  course: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    default: null
  },

  // Selected interests, if interest-based
  interests: {
    type: [String],
    default: []
  },

  steps: {
    type: [savedStepSchema],
    validate: value => value.length >= 2
  }

}, {
  timestamps: true,
  collection: 'savedRoadmaps'
});

savedRoadmapSchema.index({ student: 1, createdAt: -1 });

module.exports = mongoose.model('SavedRoadmap', savedRoadmapSchema);
