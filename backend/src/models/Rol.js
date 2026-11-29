const { DataTypes, Model } = require("sequelize");
const { con_sequelize } = require("../database/db");

class Rol extends Model {}

Rol.init(
  {
    id_rol: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    nombre: {
      type: DataTypes.STRING(100),
      unique: true,
      allowNull: false,
    },
    descripcion: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
  },
  {
    sequelize: con_sequelize,
    modelName: "Rol",
    tableName: "Rol",
    timestamps: false,
  }
);

module.exports = Rol;
