
const mongoose = require('mongoose');
const Course = require('../models/Course');
const SavedRoadmap = require('../models/SavedRoadmap');

// ======================================
// COURSE SELECTION
// ======================================

exports.courseSelection = async (req, res, next) => {
  try {
    const courses = await Course.find({})
      .select('recordId displayName originalName educationLevel category')
      .sort({ educationLevel: 1, displayName: 1 })
      .lean();

    res.render('student/courseSelection', {
      title: 'Choose Your Course',
      courses,
      error: null
    });

  } catch (error) {
    next(error);
  }
};

// ======================================
// GENERATE COURSE-BASED ROADMAP
// ======================================

exports.generateCourseRoadmap = async (req, res, next) => {
  try {
    const courseId = String(req.body.courseId || '').trim();

    if (!mongoose.isValidObjectId(courseId)) {
      return res.status(400).send('Please select a valid course.');
    }

    const course = await Course.findById(courseId).lean();

    if (!course) {
      return res.status(404).send('Selected course was not found.');
    }

    const courseName = course.displayName || course.originalName;
    const steps = [];

    const addStep = (label, note) => {
      if (note && String(note).trim()) {
        steps.push({
          label,
          note: String(note).trim()
        });
      }
    };

    addStep(
      'Your Education Level',
      `You selected ${course.educationLevel}.`
    );

    addStep(
      'Your Selected Course',
      `${courseName} — ${course.category}`
    );

    addStep(
      'Understand Your Course',
      course.introduction ||
      course.description ||
      course.originalDescription
    );

    addStep('Check Eligibility', course.eligibility);

    addStep(
      'Required Subjects',
      course.requiredSubjects?.join(', ')
    );

    addStep(
      'Entrance Examination',
      course.entranceExamination?.join(', ')
    );

    addStep('Admission Process', course.admissionProcess);

    addStep('Course Duration', course.duration);

    addStep(
      'Subjects You Will Study',
      course.subjectsStudied?.join(', ')
    );

    addStep(
      'Skills to Develop',
      course.skills?.join(', ')
    );

    addStep(
      'Higher Education Opportunities',
      course.higherStudies?.join(', ')
    );

    addStep(
      'Career Opportunities',
      course.careerOptions?.join(', ') ||
      course.jobRoles?.join(', ')
    );

    addStep(
      'Final Step: Verify Before Applying',
      'Confirm current eligibility, admission dates, fees and requirements with the official institution or admission authority.'
    );

    if (steps.length < 2) {
      return res.status(400).send(
        'There is not enough course information to generate a roadmap.'
      );
    }

    const savedRoadmap = await SavedRoadmap.create({
      student: req.student._id,
      type: 'course',
      title: `${courseName} - Educational Roadmap`,
      course: course._id,
      steps
    });

    res.render('student/roadmapResult', {
      title: 'Your Educational Roadmap',
      roadmap: savedRoadmap,
      course
    });

  } catch (error) {
    next(error);
  }
};

// ======================================
// DISPLAY STUDENT'S SAVED ROADMAPS
// ======================================

exports.myRoadmaps = async (req, res, next) => {
  try {
    const roadmaps = await SavedRoadmap.find({
      student: req.student._id
    })
      .populate(
        'course',
        'displayName originalName educationLevel category'
      )
      .sort({ createdAt: -1 })
      .lean();

    res.render('student/myRoadmaps', {
      title: 'My Saved Roadmaps',
      roadmaps
    });

  } catch (error) {
    next(error);
  }
};

// ======================================
// VIEW ONE SAVED ROADMAP
// ======================================

exports.viewSavedRoadmap = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).send('Roadmap not found.');
    }

    const roadmap = await SavedRoadmap.findOne({
      _id: req.params.id,
      student: req.student._id
    })
      .populate(
        'course',
        'displayName originalName educationLevel category'
      )
      .lean();

    if (!roadmap) {
      return res.status(404).send(
        'Roadmap not found or you do not have permission to view it.'
      );
    }

    const course = roadmap.course || {
      educationLevel: 'Interest-based',
      category: 'Career interests'
    };

    res.render('student/roadmapResult', {
      title: 'Your Educational Roadmap',
      roadmap,
      course
    });

  } catch (error) {
    next(error);
  }
};

// ======================================
// DELETE SAVED ROADMAP
// ======================================

exports.deleteSavedRoadmap = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).send('Roadmap not found.');
    }

    const deleted = await SavedRoadmap.findOneAndDelete({
      _id: req.params.id,
      student: req.student._id
    });

    if (!deleted) {
      return res.status(404).send('Roadmap not found.');
    }

    res.redirect('/student/my-roadmaps');

  } catch (error) {
    next(error);
  }
};
