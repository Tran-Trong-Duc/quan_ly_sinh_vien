const path = require('path');
const { Op } = require('sequelize');
const { validationResult } = require('express-validator');
const { Student, Department, ClassRoom, User } = require('../models');
const {
  isApiRequest,
  deleteFileIfExists,
  fileUrlFromUpload,
  paginationMeta
} = require('./helpers');

function buildWhere(query) {
  const where = {};

  if (query.search) {
    where[Op.or] = [
      { fullName: { [Op.like]: `%${query.search}%` } },
      { studentCode: { [Op.like]: `%${query.search}%` } },
      { email: { [Op.like]: `%${query.search}%` } }
    ];
  }

  if (query.departmentId) {
    where.departmentId = query.departmentId;
  }

  if (query.classId) {
    where.classId = query.classId;
  }

  if (query.gender) {
    where.gender = query.gender;
  }

  return where;
}

function buildStudentPayload(body, file, existingAvatar) {
  const avatar = file ? fileUrlFromUpload(file.filename) : existingAvatar || '/images/default-avatar.svg';
  return {
    studentCode: String(body.studentCode || '').trim(),
    fullName: String(body.fullName || '').trim(),
    gender: String(body.gender || 'male'),
    dateOfBirth: body.dateOfBirth || null,
    email: String(body.email || '').trim().toLowerCase(),
    phone: String(body.phone || '').trim(),
    address: String(body.address || '').trim(),
    departmentId: Number(body.departmentId),
    classId: Number(body.classId),
    avatar
  };
}

async function list(req, res, next) {
  try {
    const page = Math.max(1, Number(req.query.page || 1));
    const limit = Math.max(5, Number(req.query.limit || 10));
    const where = buildWhere(req.query);
    const { count, rows } = await Student.findAndCountAll({
      where,
      include: [
        { model: Department, as: 'department' },
        { model: ClassRoom, as: 'classRoom' },
        { model: User, as: 'creator', attributes: ['id', 'fullName', 'email'] }
      ],
      order: [['createdAt', 'DESC']],
      limit,
      offset: (page - 1) * limit
    });

    const departments = await Department.findAll({ order: [['name', 'ASC']] });
    const classes = await ClassRoom.findAll({
      include: [{ model: Department, as: 'department' }],
      order: [['name', 'ASC']]
    });
    const pagination = paginationMeta(page, limit, count);

    if (isApiRequest(req)) {
      return res.json({
        success: true,
        data: rows,
        pagination
      });
    }

    return res.render('students/index', {
      layout: 'layouts/main',
      title: 'Quản lý sinh viên',
      students: rows,
      departments,
      classes,
      filters: req.query,
      pagination
    });
  } catch (error) {
    return next(error);
  }
}

async function createPage(req, res, next) {
  try {
    const [departments, classes] = await Promise.all([
      Department.findAll({ order: [['name', 'ASC']] }),
      ClassRoom.findAll({
        include: [{ model: Department, as: 'department' }],
        order: [['name', 'ASC']]
      })
    ]);

    return res.render('students/form', {
      layout: 'layouts/main',
      title: 'Thêm sinh viên',
      action: '/students',
      method: 'POST',
      student: {
        studentCode: '',
        fullName: '',
        gender: 'male',
        dateOfBirth: '',
        email: '',
        phone: '',
        address: '',
        departmentId: '',
        classId: '',
        avatar: '/images/default-avatar.svg'
      },
      departments,
      classes,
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
      if (req.file) deleteFileIfExists(`/uploads/${req.file.filename}`);
      const [departments, classes] = await Promise.all([
        Department.findAll({ order: [['name', 'ASC']] }),
        ClassRoom.findAll({
          include: [{ model: Department, as: 'department' }],
          order: [['name', 'ASC']]
        })
      ]);

      if (isApiRequest(req)) {
        return res.status(400).json({ success: false, message: errors.array()[0].msg, errors: errors.array() });
      }

      return res.status(400).render('students/form', {
        layout: 'layouts/main',
        title: 'Thêm sinh viên',
        action: '/students',
        method: 'POST',
        student: buildStudentPayload(req.body, null, '/images/default-avatar.svg'),
        departments,
        classes,
        errors: errors.array()
      });
    }

    const payload = buildStudentPayload(req.body, req.file, '/images/default-avatar.svg');
    const duplicate = await Student.findOne({
      where: {
        [Op.or]: [
          { studentCode: payload.studentCode },
          { email: payload.email }
        ]
      }
    });

    if (duplicate) {
      if (req.file) deleteFileIfExists(`/uploads/${req.file.filename}`);
      const message = duplicate.studentCode === payload.studentCode ? 'Mã sinh viên đã tồn tại.' : 'Email sinh viên đã tồn tại.';
      if (isApiRequest(req)) {
        return res.status(409).json({ success: false, message });
      }
      const [departments, classes] = await Promise.all([
        Department.findAll({ order: [['name', 'ASC']] }),
        ClassRoom.findAll({
          include: [{ model: Department, as: 'department' }],
          order: [['name', 'ASC']]
        })
      ]);
      return res.status(409).render('students/form', {
        layout: 'layouts/main',
        title: 'Thêm sinh viên',
        action: '/students',
        method: 'POST',
        student: { ...payload, avatar: '/images/default-avatar.svg' },
        departments,
        classes,
        errors: [{ msg: message }]
      });
    }

    const student = await Student.create({
      ...payload,
      createdBy: req.user?.id || null
    });

    if (isApiRequest(req)) {
      return res.status(201).json({
        success: true,
        message: 'Đã thêm sinh viên.',
        data: student
      });
    }

    return res.redirect('/students?toast=student_created');
  } catch (error) {
    return next(error);
  }
}

async function show(req, res, next) {
  try {
    const student = await Student.findByPk(req.params.id, {
      include: [
        { model: Department, as: 'department' },
        { model: ClassRoom, as: 'classRoom' },
        { model: User, as: 'creator', attributes: ['id', 'fullName', 'email'] }
      ]
    });

    if (!student) {
      if (isApiRequest(req)) {
        return res.status(404).json({ success: false, message: 'Sinh viên không tồn tại.' });
      }
      return res.status(404).render('errors/404', { layout: 'layouts/auth', title: 'Không tìm thấy' });
    }

    if (isApiRequest(req)) {
      return res.json({ success: true, data: student });
    }

    return res.render('students/show', {
      layout: 'layouts/main',
      title: 'Chi tiết sinh viên',
      student
    });
  } catch (error) {
    return next(error);
  }
}

async function editPage(req, res, next) {
  try {
    const student = await Student.findByPk(req.params.id);
    if (!student) {
      return res.status(404).render('errors/404', { layout: 'layouts/auth', title: 'Không tìm thấy' });
    }

    const [departments, classes] = await Promise.all([
      Department.findAll({ order: [['name', 'ASC']] }),
      ClassRoom.findAll({
        include: [{ model: Department, as: 'department' }],
        order: [['name', 'ASC']]
      })
    ]);

    return res.render('students/form', {
      layout: 'layouts/main',
      title: 'Sửa sinh viên',
      action: `/students/${student.id}`,
      method: 'POST',
      student,
      departments,
      classes,
      errors: []
    });
  } catch (error) {
    return next(error);
  }
}

async function update(req, res, next) {
  try {
    const student = await Student.findByPk(req.params.id);
    if (!student) {
      if (req.file) deleteFileIfExists(`/uploads/${req.file.filename}`);
      if (isApiRequest(req)) {
        return res.status(404).json({ success: false, message: 'Sinh viên không tồn tại.' });
      }
      return res.status(404).render('errors/404', { layout: 'layouts/auth', title: 'Không tìm thấy' });
    }

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      if (req.file) deleteFileIfExists(`/uploads/${req.file.filename}`);
      const [departments, classes] = await Promise.all([
        Department.findAll({ order: [['name', 'ASC']] }),
        ClassRoom.findAll({
          include: [{ model: Department, as: 'department' }],
          order: [['name', 'ASC']]
        })
      ]);
      if (isApiRequest(req)) {
        return res.status(400).json({ success: false, message: errors.array()[0].msg, errors: errors.array() });
      }
      return res.status(400).render('students/form', {
        layout: 'layouts/main',
        title: 'Sửa sinh viên',
        action: `/students/${student.id}`,
        method: 'POST',
        student: { ...student.get(), ...buildStudentPayload(req.body, null, student.avatar) },
        departments,
        classes,
        errors: errors.array()
      });
    }

    const payload = buildStudentPayload(req.body, req.file, student.avatar);
    const duplicate = await Student.findOne({
      where: {
        id: { [Op.ne]: student.id },
        [Op.or]: [
          { studentCode: payload.studentCode },
          { email: payload.email }
        ]
      }
    });

    if (duplicate) {
      if (req.file) deleteFileIfExists(`/uploads/${req.file.filename}`);
      const message = duplicate.studentCode === payload.studentCode ? 'Mã sinh viên đã tồn tại.' : 'Email sinh viên đã tồn tại.';
      if (isApiRequest(req)) {
        return res.status(409).json({ success: false, message });
      }
      const [departments, classes] = await Promise.all([
        Department.findAll({ order: [['name', 'ASC']] }),
        ClassRoom.findAll({
          include: [{ model: Department, as: 'department' }],
          order: [['name', 'ASC']]
        })
      ]);
      return res.status(409).render('students/form', {
        layout: 'layouts/main',
        title: 'Sửa sinh viên',
        action: `/students/${student.id}`,
        method: 'POST',
        student: { ...student.get(), ...payload, avatar: student.avatar },
        departments,
        classes,
        errors: [{ msg: message }]
      });
    }

    if (req.file && student.avatar && student.avatar.startsWith('/uploads/')) {
      deleteFileIfExists(student.avatar);
    }

    await student.update({
      ...payload,
      createdBy: req.user?.id || student.createdBy
    });

    if (isApiRequest(req)) {
      return res.json({
        success: true,
        message: 'Đã cập nhật sinh viên.',
        data: student
      });
    }

    return res.redirect('/students?toast=student_updated');
  } catch (error) {
    return next(error);
  }
}

async function destroy(req, res, next) {
  try {
    const student = await Student.findByPk(req.params.id);
    if (!student) {
      if (isApiRequest(req)) {
        return res.status(404).json({ success: false, message: 'Sinh viên không tồn tại.' });
      }
      return res.redirect('/students?toast=student_not_found');
    }

    if (student.avatar && student.avatar.startsWith('/uploads/')) {
      deleteFileIfExists(student.avatar);
    }

    await student.destroy();
    if (isApiRequest(req)) {
      return res.json({ success: true, message: 'Đã xóa sinh viên.' });
    }

    return res.redirect('/students?toast=student_deleted');
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  list,
  createPage,
  store,
  show,
  editPage,
  update,
  destroy
};
