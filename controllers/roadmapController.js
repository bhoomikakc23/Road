const Roadmap = require('../models/Roadmap');
const Course = require('../models/Course');

const parseSteps = text => String(text || '').split(/\r?\n/).map(l => l.trim()).filter(Boolean).slice(0, 20)
  .map(l => { const [label, ...note] = l.split('|'); return { label: label.trim().slice(0, 120), note: note.join('|').trim().slice(0, 500) }; });

exports.list = async (req, res, next) => {
  try {
    const roadmaps = await Roadmap.find().populate('course', 'originalName displayName recordId').sort({ category: 1, title: 1 }).lean();
    res.render('admin/roadmaps', { title: 'Roadmaps', roadmaps });
  } catch (e) { next(e); }
};
exports.newForm = (req, res) => res.render('admin/roadmapForm', { title: 'New Roadmap', roadmap: null, error: null, courseRecordId: '' });
exports.editForm = async (req, res, next) => {
  try {
    const roadmap = await Roadmap.findById(req.params.id).populate('course', 'recordId').lean();
    if (!roadmap) return next(Object.assign(new Error('nf'), { status: 404 }));
    res.render('admin/roadmapForm', { title: 'Edit Roadmap', roadmap, error: null, courseRecordId: roadmap.course ? roadmap.course.recordId : '' });
  } catch (e) { next(e); }
};
async function save(req, res, next, existing) {
  try {
    const recordId = String(req.body.courseRecordId || '').trim();
    let course = null;
    if (recordId) { course = await Course.findOne({ recordId }).select('_id category'); if (!course) throw new Error(`No course with record ID "${recordId}"`); }
    const data = { title: String(req.body.title || '').trim(), category: String(req.body.category || '').trim(),
      course: course ? course._id : null, steps: parseSteps(req.body.steps), isGeneric: !course };
    const doc = existing || new Roadmap();
    doc.set(data); await doc.save();
    res.redirect('/admin/roadmaps');
  } catch (e) {
    if (e.name === 'ValidationError' || /No course/.test(e.message))
      return res.status(400).render('admin/roadmapForm', { title: 'Roadmap', roadmap: { ...req.body, _id: existing && existing._id, steps: parseSteps(req.body.steps) }, error: e.message, courseRecordId: req.body.courseRecordId || '' });
    next(e);
  }
}
exports.create = (req, res, next) => save(req, res, next, null);
exports.update = async (req, res, next) => { try { const r = await Roadmap.findById(req.params.id); if (!r) throw Object.assign(new Error('nf'), { status: 404 }); save(req, res, next, r); } catch (e) { next(e); } };
exports.remove = async (req, res, next) => { try { await Roadmap.findByIdAndDelete(req.params.id); res.redirect('/admin/roadmaps'); } catch (e) { next(e); } };
exports.apiForCourse = async (req, res, next) => {
  try {
    const c = await Course.findById(req.params.courseId).lean(); if (!c) return res.status(404).json({ error: 'Not found' });
    res.json((await Roadmap.findOne({ course: c._id }).lean()) || (await Roadmap.findOne({ course: null, category: c.category }).lean()));
  } catch (e) { next(e); }
};
