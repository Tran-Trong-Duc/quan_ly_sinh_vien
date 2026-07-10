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
            { name: { [Op.like]: `%${search}%` } },
            { academicYear: { [Op.like]: `%${search}%` } }
          ]
        }
      : {};

    const classes = await ClassRoom.findAll({
      where,
      include: [{ model: Department, as: 'department' }],
      order: [['name', 'ASC']]
    });

    if (isApiRequest(req)) {
      return res.json({ success: true, data: classes });
    }

    return res.render('classes/index', {
      layout: 'layouts/main',
      title: 'Quản lý lớp',
      classes,
      search
    });
  } catch (error) {
    return next(error);
  }
}

async function createPage(req, res, next) {
  try {
    const departments = await Department.findAll({ order: [['name', 'ASC']] });
    return res.render('classes/form', {
      layout: 'layouts/main',
      title: 'Thêm lớp',
      action: '/classes',
      method: 'POST',
      classRoom: { code: '', name: '', departmentId: '', academicYear: '' },
      departments,
      errors: []
    });
  } catch (error) {
    return next(error);
  }
}

async function store(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      const departments = await Department.findAll({ order: [['name', 'ASC']] });
      if (isApiRequest(req)) {
        return res.status(400).json({ success: false, message: errors.array()[0].msg, errors: errors.array() });
      }
      return res.status(400).render('classes/form', {
        layout: 'layouts/main',
        title: 'Thêm lớp',
        action: '/classes',
        method: 'POST',
        classRoom: req.body,
        departments,
        errors: errors.array()
      });
    }

    const payload = {
      code: String(req.body.code || '').trim(),
      name: String(req.body.name || '').trim(),
      departmentId: Number(req.body.departmentId),
      academicYear: String(req.body.academicYear || '').trim()
    };

    const duplicate = await ClassRoom.findOne({
      where: {
        [Op.or]: [{ code: payload.code }]
      }
    });

    if (duplicate) {
      const message = 'Mã lớp đã tồn tại.';
      if (isApiRequest(req)) {
        return res.status(409).json({ success: false, message });
      }
      const departments = await Department.findAll({ order: [['name', 'ASC']] });
      return res.status(409).render('classes/form', {
        layout: 'layouts/main',
        title: 'Thêm lớp',
        action: '/classes',
        method: 'POST',
        classRoom: payload,
        departments,
        errors: [{ msg: message }]
      });
    }

    const classRoom = await ClassRoom.create(payload);
    if (isApiRequest(req)) {
      return res.status(201).json({ success: true, message: 'Đã thêm lớp.', data: classRoom });
    }
    return res.redirect('/classes?toast=class_created');
  } catch (error) {
    return next(error);
  }
}

async function editPage(req, res, next) {
  try {
    const [classRoom, departments] = await Promise.all([
      ClassRoom.findByPk(req.params.id),
      Department.findAll({ order: [['name', 'ASC']] })
    ]);
    if (!classRoom) {
      return res.status(404).render('errors/404', { layout: 'layouts/auth', title: 'Không tìm thấy' });
    }

    return res.render('classes/form', {
      layout: 'layouts/main',
      title: 'Sửa lớp',
      action: `/classes/${classRoom.id}`,
      method: 'POST',
      classRoom,
      departments,
      errors: []
    });
  } catch (error) {
    return next(error);
  }
}

async function update(req, res, next) {
  try {
    const classRoom = await ClassRoom.findByPk(req.params.id);
    if (!classRoom) {
      if (isApiRequest(req)) {
        return res.status(404).json({ success: false, message: 'Lớp không tồn tại.' });
      }
      return res.status(404).render('errors/404', { layout: 'layouts/auth', title: 'Không tìm thấy' });
    }

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      const departments = await Department.findAll({ order: [['name', 'ASC']] });
      if (isApiRequest(req)) {
        return res.status(400).json({ success: false, message: errors.array()[0].msg, errors: errors.array() });
      }
      return res.status(400).render('classes/form', {
        layout: 'layouts/main',
        title: 'Sửa lớp',
        action: `/classes/${classRoom.id}`,
        method: 'POST',
        classRoom: { ...classRoom.get(), ...req.body },
        departments,
        errors: errors.array()
      });
    }

    const payload = {
      code: String(req.body.code || '').trim(),
      name: String(req.body.name || '').trim(),
      departmentId: Number(req.body.departmentId),
      academicYear: String(req.body.academicYear || '').trim()
    };

    const duplicate = await ClassRoom.findOne({
      where: {
        id: { [Op.ne]: classRoom.id },
        code: payload.code
      }
    });

    if (duplicate) {
      const message = 'Mã lớp đã tồn tại.';
      if (isApiRequest(req)) {
        return res.status(409).json({ success: false, message });
      }
      const departments = await Department.findAll({ order: [['name', 'ASC']] });
      return res.status(409).render('classes/form', {
        layout: 'layouts/main',
        title: 'Sửa lớp',
        action: `/classes/${classRoom.id}`,
        method: 'POST',
        classRoom: { ...classRoom.get(), ...payload },
        departments,
        errors: [{ msg: message }]
      });
    }

    const linkedStudents = await Student.count({ where: { classId: classRoom.id } });
    if (linkedStudents > 0 && payload.departmentId !== classRoom.departmentId) {
      const message = 'Không thể đổi khoa của lớp khi đã có sinh viên.';
      if (isApiRequest(req)) {
        return res.status(409).json({ success: false, message });
      }
      const departments = await Department.findAll({ order: [['name', 'ASC']] });
      return res.status(409).render('classes/form', {
        layout: 'layouts/main',
        title: 'Sửa lớp',
        action: `/classes/${classRoom.id}`,
        method: 'POST',
        classRoom: { ...classRoom.get(), ...payload },
        departments,
        errors: [{ msg: message }]
      });
    }

    await classRoom.update(payload);
    if (isApiRequest(req)) {
      return res.json({ success: true, message: 'Đã cập nhật lớp.', data: classRoom });
    }
    return res.redirect('/classes?toast=class_updated');
  } catch (error) {
    return next(error);
  }
}

async function destroy(req, res, next) {
  try {
    const classRoom = await ClassRoom.findByPk(req.params.id);
    if (!classRoom) {
      if (isApiRequest(req)) {
        return res.status(404).json({ success: false, message: 'Lớp không tồn tại.' });
      }
      return res.redirect('/classes?toast=class_not_found');
    }

    const linkedStudents = await Student.count({ where: { classId: classRoom.id } });
    if (linkedStudents > 0) {
      const message = 'Không thể xóa lớp vì còn sinh viên đang học.';
      if (isApiRequest(req)) {
        return res.status(409).json({ success: false, message });
      }
      return res.redirect('/classes?toast=class_has_students');
    }

    await classRoom.destroy();
    if (isApiRequest(req)) {
      return res.json({ success: true, message: 'Đã xóa lớp.' });
    }
    return res.redirect('/classes?toast=class_deleted');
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
