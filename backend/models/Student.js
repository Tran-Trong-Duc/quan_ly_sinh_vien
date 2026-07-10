module.exports = (sequelize, DataTypes) => {
  return sequelize.define(
    'Student',
    {
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey: true
      },
      studentCode: {
        type: DataTypes.STRING(50),
        allowNull: false,
        unique: true,
        field: 'student_code'
      },
      fullName: {
        type: DataTypes.STRING(150),
        allowNull: false
      },
      gender: {
        type: DataTypes.ENUM('male', 'female', 'other'),
        allowNull: false,
        defaultValue: 'male'
      },
      dateOfBirth: {
        type: DataTypes.DATEONLY,
        allowNull: true,
        field: 'date_of_birth'
      },
      email: {
        type: DataTypes.STRING(150),
        allowNull: false,
        unique: true
      },
      phone: {
        type: DataTypes.STRING(20),
        allowNull: true
      },
      address: {
        type: DataTypes.STRING(255),
        allowNull: true
      },
      avatar: {
        type: DataTypes.STRING(255),
        allowNull: false,
        defaultValue: '/images/default-avatar.svg'
      },
      departmentId: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false,
        field: 'department_id'
      },
      classId: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false,
        field: 'class_id'
      },
      createdBy: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: true,
        field: 'created_by'
      }
    },
    {
      tableName: 'students'
    }
  );
};
