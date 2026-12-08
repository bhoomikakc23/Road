const router = require('express').Router();
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');
const a = require('../controllers/adminController');

const ALLOWED = ['.pdf', '.png', '.jpg', '.jpeg', '.csv'];
const fileFilter = (req, file, cb) => cb(ALLOWED.includes(path.extname(file.originalname).toLowerCase()) ? null : new Error('Only PDF, PNG, JPG and CSV files are allowed'), ALLOWED.includes(path.extname(file.originalname).toLowerCase()));
const docUpload = multer({ fileFilter, limits: { fileSize: 10 * 1024 * 1024 },
  storage: multer.diskStorage({ destination: path.join(__dirname, '../uploads'),
    filename: (req, file, cb) => cb(null, crypto.randomBytes(16).toString('hex') + path.extname(file.originalname).toLowerCase()) }) });
const csvUpload = multer({ fileFilter, limits: { fileSize: 5 * 1024 * 1024 }, storage: multer.memoryStorage() });

router.get('/', a.dashboard);
router.get('/courses', a.list);
router.get('/courses/new', a.newForm);
router.post('/courses', a.create);
router.get('/courses/:id/edit', a.editForm);
router.post('/courses/:id', a.update);
router.post('/courses/:id/delete', a.remove);
router.get('/categories', a.categories);
router.post('/categories', a.addCategory);
router.post('/categories/:id/delete', a.deleteCategory);
router.get('/import', a.importPage);
router.post('/import/csv', csvUpload.single('csv'), a.importCsv);
router.post('/documents', docUpload.single('document'), a.uploadDoc);
router.get('/documents/:id/download', a.downloadDoc);
module.exports = router;
