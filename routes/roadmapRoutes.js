// Admin roadmap management (mounted under /admin/roadmaps behind protect)
const router = require('express').Router();
const r = require('../controllers/roadmapController');
router.get('/', r.list);
router.get('/new', r.newForm);
router.post('/', r.create);
router.get('/:id/edit', r.editForm);
router.post('/:id', r.update);
router.post('/:id/delete', r.remove);
module.exports = router;
