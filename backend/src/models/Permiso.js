const { DataTypes, Model } = require("sequelize");
const { con_sequelize } = require("../database/db");
const Modelo = require("./Modelo.js");
const Rol = require("./Rol.js");

class Permiso extends Model {}

Permiso.init(
  {
    id_permiso: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    rol_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: Rol,
        key: "id_rol",
      },
      onUpdate: "CASCADE",
      onDelete: "CASCADE",
    },
    modelo_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: Modelo,
        key: "id_modelo",
      },
      onUpdate: "CASCADE",
      onDelete: "CASCADE",
    },
    ver: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
    },
    crear: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
    },
    modificar: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
    },
    eliminar: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
    },
  },
  {
    sequelize: con_sequelize,
    modelName: "Permiso",
    tableName: "Permiso",
    timestamps: false,
  }
);

Permiso.belongsTo(Modelo, { foreignKey: "modelo_id", as: "modelo" });
Modelo.hasMany(Permiso, { foreignKey: "modelo_id", as: "permisos" });

Permiso.belongsTo(Rol, { foreignKey: "rol_id", as: "rol" });
Rol.hasMany(Permiso, { foreignKey: "rol_id", as: "permisos" });

module.exports = Permiso;
