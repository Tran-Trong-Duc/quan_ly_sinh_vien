const sequelize = require('../config/db');
const { DataTypes } = require('sequelize');

const User = require('./User')(sequelize, DataTypes);
const Department = require('./Department')(sequelize, DataTypes);
const ClassRoom = require('./ClassRoom')(sequelize, DataTypes);
const Student = require('./Student')(sequelize, DataTypes);

Department.hasMany(ClassRoom, { foreignKey: 'departmentId', as: 'classes', onDelete: 'RESTRICT', onUpdate: 'CASCADE' });
ClassRoom.belongsTo(Department, { foreignKey: 'departmentId', as: 'department' });

Department.hasMany(Student, { foreignKey: 'departmentId', as: 'students', onDelete: 'RESTRICT', onUpdate: 'CASCADE' });
Student.belongsTo(Department, { foreignKey: 'departmentId', as: 'department' });

ClassRoom.hasMany(Student, { foreignKey: 'classId', as: 'students', onDelete: 'RESTRICT', onUpdate: 'CASCADE' });
Student.belongsTo(ClassRoom, { foreignKey: 'classId', as: 'classRoom' });

User.hasMany(Student, { foreignKey: 'createdBy', as: 'createdStudents' });
Student.belongsTo(User, { foreignKey: 'createdBy', as: 'creator' });

module.exports = {
  sequelize,
  User,
  Department,
  ClassRoom,
  Student
};
