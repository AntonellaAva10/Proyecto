const { DataTypes, Model } = require("sequelize");
const { con_sequelize } = require("../database/db");

class Modelo extends Model {}

Modelo.init(
  {
    id_modelo: {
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
    modelName: "Modelo",
    tableName: "Modelo",
    timestamps: false,
  }
);

module.exports = Modelo;