const { Op } = require('sequelize');
const { validationResult } = require('express-validator');
const { Department, ClassRoom, Student } = require('../models');
const { isApiRequest } = require('./helpers');

async function list(req, res, next) {
  try {
    const search = String(req.query.search || '').trim();
    const where = search
      ? {
          [Op.or]: [
            { code: { [Op.like]: `%${search}%` } },
            { name: { [Op.like]: `%${search}%` } }
          ]
        }
      : {};

    const departments = await Department.findAll({
      where,
      order: [['name', 'ASC']],
      include: [{ model: ClassRoom, as: 'classes' }]
    });

    if (isApiRequest(req)) {
      return res.json({ success: true, data: departments });
    }

    return res.render('departments/index', {
      layout: 'layouts/main',
      title: 'Quản lý khoa',
      departments,
      search
    });
  } catch (error) {
    return next(error);
  }
}

async function createPage(req, res) {
  return res.render('departments/form', {
    layout: 'layouts/main',
    title: 'Thêm khoa',
    action: '/departments',
    method: 'POST',
    department: { code: '', name: '', description: '' },
    errors: []
  });
}

async function store(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      if (isApiRequest(req)) {
        return res.status(400).json({ success: false, message: errors.array()[0].msg, errors: errors.array() });
      }
      return res.status(400).render('departments/form', {
        layout: 'layouts/main',
        title: 'Thêm khoa',
        action: '/departments',
        method: 'POST',
        department: req.body,
        errors: errors.array()
      });
    }

    const payload = {
      code: String(req.body.code || '').trim(),
      name: String(req.body.name || '').trim(),
      description: String(req.body.description || '').trim()
    };

    const duplicate = await Department.findOne({
      where: {
        [Op.or]: [{ code: payload.code }, { name: payload.name }]
      }
    });

    if (duplicate) {
      const message = duplicate.code === payload.code ? 'Mã khoa đã tồn tại.' : 'Tên khoa đã tồn tại.';
      if (isApiRequest(req)) {
        return res.status(409).json({ success: false, message });
      }
      return res.status(409).render('departments/form', {
        layout: 'layouts/main',
        title: 'Thêm khoa',
        action: '/departments',
        method: 'POST',
        department: payload,
        errors: [{ msg: message }]
      });
    }

    const department = await Department.create(payload);
    if (isApiRequest(req)) {
      return res.status(201).json({ success: true, message: 'Đã thêm khoa.', data: department });
    }
    return res.redirect('/departments?toast=department_created');
  } catch (error) {
    return next(error);
  }
}

async function editPage(req, res, next) {
  try {
    const department = await Department.findByPk(req.params.id);
    if (!department) {
      return res.status(404).render('errors/404', { layout: 'layouts/auth', title: 'Không tìm thấy' });
    }

    return res.render('departments/form', {
      layout: 'layouts/main',
      title: 'Sửa khoa',
      action: `/departments/${department.id}`,
      method: 'POST',
      department,
      errors: []
    });
  } catch (error) {
    return next(error);
  }
}

async function update(req, res, next) {
  try {
    const department = await Department.findByPk(req.params.id);
    if (!department) {
      if (isApiRequest(req)) {
        return res.status(404).json({ success: false, message: 'Khoa không tồn tại.' });
      }
      return res.status(404).render('errors/404', { layout: 'layouts/auth', title: 'Không tìm thấy' });
    }

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      if (isApiRequest(req)) {
        return res.status(400).json({ success: false, message: errors.array()[0].msg, errors: errors.array() });
      }
      return res.status(400).render('departments/form', {
        layout: 'layouts/main',
        title: 'Sửa khoa',
        action: `/departments/${department.id}`,
        method: 'POST',
        department: { ...department.get(), ...req.body },
        errors: errors.array()
      });
    }

    const payload = {
      code: String(req.body.code || '').trim(),
      name: String(req.body.name || '').trim(),
      description: String(req.body.description || '').trim()
    };

    const duplicate = await Department.findOne({
      where: {
        id: { [Op.ne]: department.id },
        [Op.or]: [{ code: payload.code }, { name: payload.name }]
      }
    });

    if (duplicate) {
      const message = duplicate.code === payload.code ? 'Mã khoa đã tồn tại.' : 'Tên khoa đã tồn tại.';
      if (isApiRequest(req)) {
        return res.status(409).json({ success: false, message });
      }
      return res.status(409).render('departments/form', {
        layout: 'layouts/main',
        title: 'Sửa khoa',
        action: `/departments/${department.id}`,
        method: 'POST',
        department: { ...department.get(), ...payload },
        errors: [{ msg: message }]
      });
    }

    await department.update(payload);
    if (isApiRequest(req)) {
      return res.json({ success: true, message: 'Đã cập nhật khoa.', data: department });
    }
    return res.redirect('/departments?toast=department_updated');
  } catch (error) {
    return next(error);
  }
}

async function destroy(req, res, next) {
  try {
    const department = await Department.findByPk(req.params.id);
    if (!department) {
      if (isApiRequest(req)) {
        return res.status(404).json({ success: false, message: 'Khoa không tồn tại.' });
      }
      return res.redirect('/departments?toast=department_not_found');
    }

    const linkedStudents = await Student.count({ where: { departmentId: department.id } });
    const linkedClasses = await ClassRoom.count({ where: { departmentId: department.id } });
    if (linkedStudents > 0 || linkedClasses > 0) {
      const message = 'Không thể xóa khoa vì còn dữ liệu liên kết.';
      if (isApiRequest(req)) {
        return res.status(409).json({ success: false, message });
      }
      return res.redirect('/departments?toast=department_has_links');
    }

    await department.destroy();
    if (isApiRequest(req)) {
      return res.json({ success: true, message: 'Đã xóa khoa.' });
    }
    return res.redirect('/departments?toast=department_deleted');
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  list,
  createPage,
  store,
  editPage,
  update,
  destroy
};
