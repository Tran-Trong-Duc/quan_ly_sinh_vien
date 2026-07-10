const express = require('express');
const { body } = require('express-validator');
const { requireAuth } = require('../middleware/auth');
const upload = require('../middleware/upload');
const profileController = require('../controllers/profileController');

const router = express.Router();

router.get('/', requireAuth, profileController.show);
router.post(
  '/',
  requireAuth,
  upload.single('avatar'),
  [
    body('fullName').trim().isLength({ min: 2 }).withMessage('Họ tên là bắt buộc.'),
    body('email').trim().isEmail().withMessage('Email không hợp lệ.')
  ],
  profileController.updateInfo
);
router.post(
  '/password',
  requireAuth,
  [
    body('currentPassword').isLength({ min: 6 }).withMessage('Vui lòng nhập mật khẩu hiện tại.'),
    body('newPassword').isLength({ min: 6 }).withMessage('Mật khẩu mới phải có ít nhất 6 ký tự.'),
    body('confirmPassword').custom((value, { req }) => value === req.body.newPassword).withMessage('Xác nhận mật khẩu không khớp.')
  ],
  profileController.changePassword
);

module.exports = router;
