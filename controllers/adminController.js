const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const { parse } = require('csv-parse/sync');
const Course = require('../models/Course');
const Category = require('../models/Category');
const Roadmap = require('../models/Roadmap');
const SourceDocument = require('../models/SourceDocument');
const { buildFilter } = require('./courseController');

const TEXT_FIELDS = ['displayName', 'abbreviation', 'fullName', 'introduction', 'description', 'duration', 'eligibility', 'admissionProcess', 'academicYear', 'sourceDocument'];
const LIST_FIELDS = ['requiredSubjects', 'entranceExamination', 'subjectsStudied', 'skills', 'higherStudies', 'careerOptions', 'jobRoles', 'furtherSpecialization', 'officialReferences'];
const VERIFICATION = ['source-only', 'pending', 'verified'];
const clean = v => (typeof v === 'string' ? v.trim().slice(0, 5000) : '');
const toList = v => (Array.isArray(v) ? v : String(v || '').split(/\r?\n|\|/)).map(x => String(x).trim().slice(0, 500)).filter(Boolean).slice(0, 50);
const newId = prefix => `${prefix}-${Date.now().toString(36)}${crypto.randomBytes(2).toString('hex')}`.toUpperCase();

exports.dashboard = async (req, res, next) => {
  try {
    const [total, a10, a12, source, verified, custom, cats, roadmaps, failedSource] = await Promise.all([
      Course.countDocuments(), Course.countDocuments({ educationLevel: 'After 10th' }), Course.countDocuments({ educationLevel: 'After 12th' }),
      Course.countDocuments({ isSourceRecord: true }), Course.countDocuments({ verificationStatus: 'verified' }),
      Course.countDocuments({ isSourceRecord: false }), Category.countDocuments(), Roadmap.countDocuments(),
      Course.countDocuments({ isSourceRecord: true, verificationStatus: 'source-only' })]);
    let report = null;
    try { report = JSON.parse(fs.readFileSync(path.join(__dirname, '../reports/import-report.json'), 'utf8')); } catch (e) { /* none yet */ }
    res.render('admin/dashboard', { title: 'Dashboard', stats: { total, a10, a12, source, verified, custom, cats, roadmaps, sourceOnly: failedSource }, report });
  } catch (e) { next(e); }
};

exports.list = async (req, res, next) => {
  try {
    const filter = buildFilter(req.query);
    if (['source-only', 'pending', 'verified'].includes(req.query.status)) filter.verificationStatus = req.query.status;
    const page = Math.max(1, parseInt(req.query.page, 10) || 1), per = 30;
    const [courses, total] = await Promise.all([Course.find(filter).sort({ recordId: 1 }).skip((page - 1) * per).limit(per).lean(), Course.countDocuments(filter)]);
    res.render('admin/courses', { title: 'Courses', courses, total, page, pages: Math.max(1, Math.ceil(total / per)),
      query: { q: clean(req.query.q), level: clean(req.query.level), status: clean(req.query.status) }, flash: req.query.msg || '' });
  } catch (e) { next(e); }
};

const formData = async () => ({ categories: await Category.find().sort({ order: 1 }).lean() });
exports.newForm = async (req, res, next) => { try { res.render('admin/courseForm', { title: 'Add Course', course: null, error: null, ...(await formData()), VERIFICATION }); } catch (e) { next(e); } };
exports.editForm = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id).lean();
    if (!course) return next(Object.assign(new Error('nf'), { status: 404 }));
    res.render('admin/courseForm', { title: 'Edit Course', course, error: null, ...(await formData()), VERIFICATION });
  } catch (e) { next(e); }
};

function applyBody(doc, body, isNew) {
  TEXT_FIELDS.forEach(k => { if (body[k] !== undefined) doc[k] = clean(body[k]); });
  LIST_FIELDS.forEach(k => { if (body[k] !== undefined) doc[k] = toList(body[k]); });
  if (VERIFICATION.includes(body.verificationStatus)) doc.verificationStatus = body.verificationStatus;
  // Level/category/institution type are source facts for source records: only editable on admin-created courses.
  if (isNew || !doc.isSourceRecord) {
    if (['After 10th', 'After 12th'].includes(body.educationLevel)) doc.educationLevel = body.educationLevel;
    if (body.category !== undefined) doc.category = clean(body.category);
    if (body.institutionType !== undefined) doc.institutionType = clean(body.institutionType);
  }
}

exports.create = async (req, res, next) => {
  try {
    const originalName = clean(req.body.originalName);
    const doc = new Course({ recordId: newId('ADM'), sourceKey: 'ADMIN', isSourceRecord: false, originalName, educationLevel: 'After 12th', category: 'Unassigned' });
    doc.originalSerialNumber = req.body.originalSerialNumber ? parseInt(req.body.originalSerialNumber, 10) || undefined : undefined;
    applyBody(doc, req.body, true);
    await doc.save();
    res.redirect('/admin/courses?msg=' + encodeURIComponent('Course added'));
  } catch (e) {
    if (e.name === 'ValidationError') return res.status(400).render('admin/courseForm', { title: 'Add Course', course: { ...req.body }, error: e.message, ...(await formData()), VERIFICATION });
    next(e);
  }
};

exports.update = async (req, res, next) => {
  try {
    const doc = await Course.findById(req.params.id);
    if (!doc) return next(Object.assign(new Error('nf'), { status: 404 }));
    applyBody(doc, req.body, false);          // original* fields are immutable in the schema as well
    await doc.save();
    res.redirect('/admin/courses?msg=' + encodeURIComponent('Course updated'));
  } catch (e) {
    if (e.name === 'ValidationError') return res.status(400).render('admin/courseForm', { title: 'Edit Course', course: { ...req.body, _id: req.params.id, recordId: '', isSourceRecord: false }, error: e.message, ...(await formData()), VERIFICATION });
    next(e);
  }
};

exports.remove = async (req, res, next) => {
  try {
    await Course.findByIdAndDelete(req.params.id);
    await Roadmap.deleteMany({ course: req.params.id });
    res.redirect('/admin/courses?msg=' + encodeURIComponent('Course deleted (re-run npm run import to restore any source record)'));
  } catch (e) { next(e); }
};

// ---- Categories ----
exports.categories = async (req, res, next) => {
  try {
    const categories = await Category.find().sort({ order: 1 }).lean();
    const counts = await Course.aggregate([{ $group: { _id: '$category', n: { $sum: 1 } } }]);
    const m = {}; counts.forEach(c => { m[c._id] = c.n; });
    categories.forEach(c => { c.count = m[c.name] || 0; });
    res.render('admin/categories', { title: 'Categories', categories, error: req.query.err || '' });
  } catch (e) { next(e); }
};
exports.addCategory = async (req, res, next) => {
  try {
    const name = clean(req.body.name), level = req.body.educationLevel;
    if (!name || !['After 10th', 'After 12th'].includes(level)) return res.redirect('/admin/categories?err=Name and level required');
    const slug = (level + '-' + name).toLowerCase().replace(/[^a-z0-9]+/g, '-');
    await Category.updateOne({ slug }, { $setOnInsert: { name, slug, educationLevel: level, order: 99 } }, { upsert: true });
    res.redirect('/admin/categories');
  } catch (e) { next(e); }
};
exports.deleteCategory = async (req, res, next) => {
  try {
    const cat = await Category.findById(req.params.id);
    if (cat && await Course.exists({ category: cat.name })) return res.redirect('/admin/categories?err=Category still has courses');
    if (cat) await cat.deleteOne();
    res.redirect('/admin/categories');
  } catch (e) { next(e); }
};

// ---- CSV import + document uploads ----
exports.importPage = async (req, res, next) => {
  try { res.render('admin/import', { title: 'Import & Documents', docs: await SourceDocument.find().sort({ createdAt: 1 }).lean(), result: null, msg: req.query.msg || '' }); }
  catch (e) { next(e); }
};

exports.importCsv = async (req, res, next) => {
  try {
    if (!req.file) throw new Error('Choose a CSV file');
    const rows = parse(req.file.buffer, { columns: h => h.map(x => x.trim()), skip_empty_lines: true, bom: true, trim: true });
    const result = { created: 0, failed: [] };
    for (let i = 0; i < rows.length; i++) {
      const r = rows[i];
      try {
        const doc = new Course({ recordId: newId('CSV'), sourceKey: 'CSV', isSourceRecord: false, originalName: clean(r.originalName || r.name),
          educationLevel: r.educationLevel, category: clean(r.category) });
        if (r.originalSerialNumber) doc.originalSerialNumber = parseInt(r.originalSerialNumber, 10) || undefined;
        const body = { ...r, institutionType: r.institutionType, verificationStatus: VERIFICATION.includes(r.verificationStatus) ? r.verificationStatus : 'pending' };
        LIST_FIELDS.forEach(k => { if (r[k] !== undefined) body[k] = toList(r[k]); });
        applyBody(doc, body, true);
        if (!doc.sourceDocument) doc.sourceDocument = 'CSV import: ' + req.file.originalname;
        await doc.save(); result.created++;
      } catch (e) { result.failed.push({ row: i + 2, name: r.originalName || r.name || '', error: e.message }); }
    }
    res.render('admin/import', { title: 'Import & Documents', docs: await SourceDocument.find().sort({ createdAt: 1 }).lean(), result, msg: '' });
  } catch (e) {
    res.status(400).render('admin/import', { title: 'Import & Documents', docs: await SourceDocument.find().lean(), result: { created: 0, failed: [{ row: '-', name: '', error: e.message }] }, msg: '' });
  }
};

exports.uploadDoc = async (req, res, next) => {
  try {
    if (!req.file) throw new Error('Choose a file');
    await SourceDocument.create({ title: clean(req.body.title) || req.file.originalname, type: path.extname(req.file.originalname).slice(1).toLowerCase(),
      fileName: req.file.filename, originalFileName: req.file.originalname, notes: clean(req.body.notes) });
    res.redirect('/admin/import?msg=' + encodeURIComponent('Document uploaded'));
  } catch (e) { next(e); }
};
exports.downloadDoc = async (req, res, next) => {
  try {
    const d = await SourceDocument.findById(req.params.id);
    if (!d || !d.fileName) return next(Object.assign(new Error('nf'), { status: 404 }));
    res.download(path.join(__dirname, '../uploads', path.basename(d.fileName)), d.originalFileName);
  } catch (e) { next(e); }
};
