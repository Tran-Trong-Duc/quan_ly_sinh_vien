const dayjs = require('dayjs');
const { Op } = require('sequelize');
const { sequelize, Student, Department, ClassRoom } = require('../models');
const { isApiRequest } = require('./helpers');

async function getDashboardData() {
  const now = dayjs();
  const recentThreshold = now.subtract(7, 'day').toDate();

  const [totalStudents, totalDepartments, totalClasses, newStudents, departments, genderCounts, latestStudents] =
    await Promise.all([
      Student.count(),
      Department.count(),
      ClassRoom.count(),
      Student.count({
        where: {
          createdAt: {
            [Op.gte]: recentThreshold
          }
        }
      }),
      Department.findAll({
        include: [
          {
            model: Student,
            as: 'students',
            attributes: ['id']
          }
        ],
        order: [['name', 'ASC']]
      }),
      Promise.all([
        Student.count({ where: { gender: 'male' } }),
        Student.count({ where: { gender: 'female' } }),
        Student.count({ where: { gender: 'other' } })
      ]),
      Student.findAll({
        include: [
          { model: Department, as: 'department' },
          { model: ClassRoom, as: 'classRoom' }
        ],
        order: [['createdAt', 'DESC']],
        limit: 6
      })
    ]);

  return {
    stats: {
      totalStudents,
      totalDepartments,
      totalClasses,
      newStudents
    },
    departmentChart: departments.map((department) => ({
      label: department.name,
      value: department.students.length
    })),
    genderChart: [
      { label: 'Nam', value: genderCounts[0] },
      { label: 'Nữ', value: genderCounts[1] },
      { label: 'Khác', value: genderCounts[2] }
    ],
    latestStudents
  };
}

async function index(req, res, next) {
  try {
    const data = await getDashboardData();
    if (isApiRequest(req)) {
      return res.json({
        success: true,
        message: 'Dashboard data loaded.',
        data
      });
    }

    return res.render('dashboard/index', {
      layout: 'layouts/main',
      title: 'Dashboard',
      ...data
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  index,
  getDashboardData
};
