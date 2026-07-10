const express = require('express');
const { body } = require('express-validator');
const { requireAuth } = require('../middleware/auth');
const { requireAdmin } = require('../middleware/authorize');
const classController = require('../controllers/classController');

const router = express.Router();

const classValidators = [
  body('code').trim().notEmpty().withMessage('Mã lớp là bắt buộc.'),
  body('name').trim().notEmpty().withMessage('Tên lớp là bắt buộc.'),
  body('departmentId').isInt({ min: 1 }).withMessage('Vui lòng chọn khoa.')
];

router.use(requireAuth, requireAdmin);
router.get('/', classController.list);
router.get('/new', classController.createPage);
router.post('/', classValidators, classController.store);
router.get('/:id/edit', classController.editPage);
router.post('/:id', classValidators, classController.update);
router.post('/:id/delete', classController.destroy);

module.exports = router;
