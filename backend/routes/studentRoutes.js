const express = require('express');
const { body } = require('express-validator');
const { requireAuth } = require('../middleware/auth');
const { requireAdmin } = require('../middleware/authorize');
const upload = require('../middleware/upload');
const studentController = require('../controllers/studentController');

const router = express.Router();

const studentValidators = [
  body('studentCode').trim().notEmpty().withMessage('Mã sinh viên là bắt buộc.'),
  body('fullName').trim().isLength({ min: 2 }).withMessage('Họ tên là bắt buộc.'),
  body('gender').isIn(['male', 'female', 'other']).withMessage('Giới tính không hợp lệ.'),
  body('dateOfBirth').optional({ checkFalsy: true }).isISO8601().withMessage('Ngày sinh không hợp lệ.'),
  body('email').trim().isEmail().withMessage('Email không hợp lệ.'),
  body('departmentId').isInt({ min: 1 }).withMessage('Vui lòng chọn khoa.'),
  body('classId').isInt({ min: 1 }).withMessage('Vui lòng chọn lớp.')
];

router.get('/', requireAuth, studentController.list);
router.get('/new', requireAuth, requireAdmin, studentController.createPage);
router.post('/', requireAuth, requireAdmin, upload.single('avatar'), studentValidators, studentController.store);
router.get('/:id', requireAuth, requireAdmin, studentController.show);
router.get('/:id/edit', requireAuth, requireAdmin, studentController.editPage);
router.post('/:id', requireAuth, requireAdmin, upload.single('avatar'), studentValidators, studentController.update);
router.post('/:id/delete', requireAuth, requireAdmin, studentController.destroy);

module.exports = router;
