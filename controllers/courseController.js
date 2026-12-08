const Course = require('../models/Course');
const Category = require('../models/Category');
const Roadmap = require('../models/Roadmap');
const after10 = require('../data/after10');
const kea = require('../data/kea');

const esc = s => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const s = v => (typeof v === 'string' ? v.trim().slice(0, 100) : '');
const PER_PAGE = 24;

const FILTERS = [
  { label: 'After 10th', level: 'After 10th' }, { label: 'After 12th', level: 'After 12th' },
  { label: 'Degree', category: 'Degree' }, { label: 'Medical', category: 'Medical' },
  { label: 'Professional', category: 'Professional' }, { label: 'Technical', category: 'Technical' },
  { label: 'PhD', category: 'PhD' }, { label: 'Diploma', category: 'Diploma Courses' },
  { label: 'Polytechnic', category: 'Polytechnic Courses' }, { label: 'Paramedical', category: 'Paramedical Courses' },
  { label: 'ITI', category: 'ITI Courses' }, { label: 'Vocational', category: 'Vocational Courses' }
];

exports.buildFilter = (q) => {
  const f = {};
  const level = s(q.level), category = s(q.category), text = s(q.q);
  if (['After 10th', 'After 12th'].includes(level)) f.educationLevel = level;
  if (category) f.category = category;
  if (text) {
    const rx = new RegExp(esc(text), 'i');
    f.$or = ['originalName', 'displayName', 'abbreviation', 'fullName', 'category', 'institutionType', 'educationLevel', 'careerOptions', 'jobRoles']
      .map(k => ({ [k]: rx }));
  }
  return f;
};

exports.home = async (req, res, next) => {
  try {
    const popularNames = ['BE', 'B Tech', 'MBBS', 'B Com', 'BBA', 'BCA', 'B Sc', 'BA', 'Science', 'Commerce', 'Arts', 'Diploma in Engineering'];
    const [popular, counts, total] = await Promise.all([
      Course.find({ originalName: { $in: popularNames } }).sort({ recordId: 1 }).limit(8).lean(),
      Course.aggregate([{ $group: { _id: { l: '$educationLevel', c: '$category' }, n: { $sum: 1 } } }]),
      Course.countDocuments()
    ]);
    const categories = await Category.find().sort({ order: 1 }).lean();
    const countMap = {}; counts.forEach(c => { countMap[`${c._id.l}|${c._id.c}`] = c.n; });
    categories.forEach(c => { c.count = countMap[`${c.educationLevel}|${c.name}`] || 0; });
    res.render('home', { title: 'PathFinder – Your Education Roadmap', popular, categories, total });
  } catch (e) { next(e); }
};

exports.after10 = async (req, res, next) => {
  try {
    const courses = await Course.find({ educationLevel: 'After 10th' }).sort({ recordId: 1 }).lean();
    const order = after10.CATEGORIES.map(c => c.name);
    const extra = [...new Set(courses.map(c => c.category))].filter(c => !order.includes(c));
    const groups = [...order, ...extra].map(name => ({ name, courses: courses.filter(c => c.category === name) }));
    res.render('after10', { title: 'After 10th Courses', groups, total: courses.length });
  } catch (e) { next(e); }
};

exports.after12 = async (req, res, next) => {
  try {
    const courses = await Course.find({ educationLevel: 'After 12th' }).sort({ originalSerialNumber: 1, recordId: 1 }).lean();
    const order = kea.GROUPS.map(g => g.category);
    const extra = [...new Set(courses.map(c => c.category))].filter(c => !order.includes(c));
    const groups = [...order, ...extra].map(name => ({ name, courses: courses.filter(c => c.category === name) }));
    res.render('after12', { title: 'After 12th Courses', groups, total: courses.length });
  } catch (e) { next(e); }
};

exports.list = async (req, res, next) => {
  try {
    const filter = exports.buildFilter(req.query);
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const [courses, total] = await Promise.all([
      Course.find(filter).sort({ educationLevel: 1, recordId: 1 }).skip((page - 1) * PER_PAGE).limit(PER_PAGE).lean(),
      Course.countDocuments(filter)
    ]);
    res.render('courses', { title: 'Explore Courses', courses, total, page, pages: Math.max(1, Math.ceil(total / PER_PAGE)),
      query: { q: s(req.query.q), level: s(req.query.level), category: s(req.query.category) }, FILTERS });
  } catch (e) { next(e); }
};

exports.details = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id).lean();
    if (!course) return next(Object.assign(new Error('Course not found'), { status: 404 }));
    const roadmap = (await Roadmap.findOne({ course: course._id }).lean()) ||
                    (await Roadmap.findOne({ course: null, category: course.category }).lean());
    res.render('courseDetails', { title: course.displayName || course.originalName, course, roadmap });
  } catch (e) { next(e); }
};

exports.compare = async (req, res, next) => {
  try {
    let ids = req.query.ids || [];
    ids = (Array.isArray(ids) ? ids : String(ids).split(',')).filter(i => /^[a-f\d]{24}$/i.test(i)).slice(0, 6);
    const courses = ids.length ? await Course.find({ _id: { $in: ids } }).lean() : [];
    // Only rows where at least one selected course has reliable (non-empty) data
    const rows = [
      ['Level', 'educationLevel'], ['Category', 'category'], ['Duration', 'duration'], ['Eligibility', 'eligibility'],
      ['Required subjects', 'requiredSubjects'], ['Admission process', 'admissionProcess'],
      ['Entrance examination', 'entranceExamination'], ['Higher studies', 'higherStudies'], ['Career opportunities', 'careerOptions']
    ].filter(([, k]) => courses.some(c => Array.isArray(c[k]) ? c[k].length : c[k]));
    res.render('comparison', { title: 'Compare Courses', courses, rows });
  } catch (e) { next(e); }
};

exports.page = view => (req, res) => res.render(view, { title: view[0].toUpperCase() + view.slice(1) });

exports.apiList = async (req, res, next) => {
  try {
    const filter = exports.buildFilter(req.query);
    const limit = Math.min(200, parseInt(req.query.limit, 10) || 50);
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const [data, total] = await Promise.all([
      Course.find(filter).sort({ recordId: 1 }).skip((page - 1) * limit).limit(limit).lean(), Course.countDocuments(filter)]);
    res.json({ total, page, limit, data });
  } catch (e) { next(e); }
};
exports.apiOne = async (req, res, next) => {
  try { const c = await Course.findById(req.params.id).lean(); if (!c) return res.status(404).json({ error: 'Not found' }); res.json(c); }
  catch (e) { next(e); }
};
