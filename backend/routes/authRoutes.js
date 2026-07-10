const express = require('express');
const { body } = require('express-validator');
const { guestOnly } = require('../middleware/auth');
const authController = require('../controllers/authController');

const router = express.Router();

router.get('/login', guestOnly, authController.renderLogin);
router.post(
  '/login',
  [
    body('email').trim().isEmail().withMessage('Vui lòng nhập email hợp lệ.'),
    body('password').isLength({ min: 6 }).withMessage('Mật khẩu phải có ít nhất 6 ký tự.')
  ],
  authController.login
);

router.get('/register', guestOnly, authController.renderRegister);
router.post(
  '/register',
  [
    body('fullName').trim().isLength({ min: 2 }).withMessage('Họ tên phải có ít nhất 2 ký tự.'),
    body('email').trim().isEmail().withMessage('Vui lòng nhập email hợp lệ.'),
    body('password').isLength({ min: 6 }).withMessage('Mật khẩu phải có ít nhất 6 ký tự.'),
    body('confirmPassword').custom((value, { req }) => value === req.body.password).withMessage('Mật khẩu xác nhận không khớp.')
  ],
  authController.register
);

router.get('/logout', authController.logout);

module.exports = router;
