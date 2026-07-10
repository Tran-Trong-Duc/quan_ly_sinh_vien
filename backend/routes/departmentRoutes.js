const express = require('express');
const { body } = require('express-validator');
const { requireAuth } = require('../middleware/auth');
const { requireAdmin } = require('../middleware/authorize');
const departmentController = require('../controllers/departmentController');

const router = express.Router();

const departmentValidators = [
  body('code').trim().notEmpty().withMessage('Mã khoa là bắt buộc.'),
  body('name').trim().notEmpty().withMessage('Tên khoa là bắt buộc.')
];

router.use(requireAuth, requireAdmin);
router.get('/', departmentController.list);
router.get('/new', departmentController.createPage);
router.post('/', departmentValidators, departmentController.store);
router.get('/:id/edit', departmentController.editPage);
router.post('/:id', departmentValidators, departmentController.update);
router.post('/:id/delete', departmentController.destroy);

module.exports = router;
