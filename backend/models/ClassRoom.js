module.exports = (sequelize, DataTypes) => {
  return sequelize.define(
    'ClassRoom',
    {
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey: true
      },
      code: {
        type: DataTypes.STRING(50),
        allowNull: false,
        unique: true
      },
      name: {
        type: DataTypes.STRING(150),
        allowNull: false
      },
      departmentId: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false,
        field: 'department_id'
      },
      academicYear: {
        type: DataTypes.STRING(20),
        allowNull: true
      }
    },
    {
      tableName: 'classes'
    }
  );
};
