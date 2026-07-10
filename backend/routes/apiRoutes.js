const express = require('express');
const { body } = require('express-validator');
const { requireAuth } = require('../middleware/auth');
const { requireAdmin } = require('../middleware/authorize');
const upload = require('../middleware/upload');
const authController = require('../controllers/authController');
const dashboardController = require('../controllers/dashboardController');
const studentController = require('../controllers/studentController');
const departmentController = require('../controllers/departmentController');
const classController = require('../controllers/classController');
const profileController = require('../controllers/profileController');

const router = express.Router();

const studentValidators = [
  body('studentCode').trim().notEmpty().withMessage('Mã sinh viên là bắt buộc.'),
  body('fullName').trim().isLength({ min: 2 }).withMessage('Họ tên là bắt buộc.'),
  body('gender').isIn(['male', 'female', 'other']).withMessage('Giới tính không hợp lệ.'),
  body('email').trim().isEmail().withMessage('Email không hợp lệ.'),
  body('departmentId').isInt({ min: 1 }).withMessage('Vui lòng chọn khoa.'),
  body('classId').isInt({ min: 1 }).withMessage('Vui lòng chọn lớp.')
];

const departmentValidators = [
  body('code').trim().notEmpty().withMessage('Mã khoa là bắt buộc.'),
  body('name').trim().notEmpty().withMessage('Tên khoa là bắt buộc.')
];

const classValidators = [
  body('code').trim().notEmpty().withMessage('Mã lớp là bắt buộc.'),
  body('name').trim().notEmpty().withMessage('Tên lớp là bắt buộc.'),
  body('departmentId').isInt({ min: 1 }).withMessage('Vui lòng chọn khoa.')
];

router.post('/auth/login', [
  body('email').trim().isEmail().withMessage('Vui lòng nhập email hợp lệ.'),
  body('password').isLength({ min: 6 }).withMessage('Mật khẩu phải có ít nhất 6 ký tự.')
], authController.login);
router.post('/auth/register', [
  body('fullName').trim().isLength({ min: 2 }).withMessage('Họ tên phải có ít nhất 2 ký tự.'),
  body('email').trim().isEmail().withMessage('Vui lòng nhập email hợp lệ.'),
  body('password').isLength({ min: 6 }).withMessage('Mật khẩu phải có ít nhất 6 ký tự.'),
  body('confirmPassword').custom((value, { req }) => value === req.body.password).withMessage('Mật khẩu xác nhận không khớp.')
], authController.register);

router.use(requireAuth);

router.get('/dashboard/stats', dashboardController.index);

router.get('/students', studentController.list);
router.post('/students', requireAdmin, upload.single('avatar'), studentValidators, studentController.store);
router.get('/students/:id', requireAdmin, studentController.show);
router.put('/students/:id', requireAdmin, upload.single('avatar'), studentValidators, studentController.update);
router.delete('/students/:id', requireAdmin, studentController.destroy);

router.get('/departments', requireAdmin, departmentController.list);
router.post('/departments', requireAdmin, departmentValidators, departmentController.store);
router.put('/departments/:id', requireAdmin, departmentValidators, departmentController.update);
router.delete('/departments/:id', requireAdmin, departmentController.destroy);

router.get('/classes', requireAdmin, classController.list);
router.post('/classes', requireAdmin, classValidators, classController.store);
router.put('/classes/:id', requireAdmin, classValidators, classController.update);
router.delete('/classes/:id', requireAdmin, classController.destroy);

router.get('/profile', profileController.show);
router.put('/profile', upload.single('avatar'), [
  body('fullName').trim().isLength({ min: 2 }).withMessage('Họ tên là bắt buộc.'),
  body('email').trim().isEmail().withMessage('Email không hợp lệ.')
], profileController.updateInfo);
router.put('/profile/password', [
  body('currentPassword').isLength({ min: 6 }).withMessage('Vui lòng nhập mật khẩu hiện tại.'),
  body('newPassword').isLength({ min: 6 }).withMessage('Mật khẩu mới phải có ít nhất 6 ký tự.'),
  body('confirmPassword').custom((value, { req }) => value === req.body.newPassword).withMessage('Xác nhận mật khẩu không khớp.')
], profileController.changePassword);

module.exports = router;
