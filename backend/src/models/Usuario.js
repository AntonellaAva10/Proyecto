const { DataTypes, Model } = require("sequelize");
const { con_sequelize } = require("../database/db");
const Rol = require("./Rol");

class Usuario extends Model {}

Usuario.init(
  {
    id_usuario: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    nombre: {
      type: DataTypes.STRING(50),
      allowNull: false,
    },
    email: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    password: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    rol_id: {
      type: DataTypes.INTEGER(100),
      allowNull: false,
      defaultValue: 1,
      references: {
        model: Rol,
        key: "id_rol",
      },
      onUpdate: "CASCADE",
      onDelete: "RESTRICT",
    },
    fecha_creacion: {
      type: DataTypes.DATEONLY,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    fecha_actualizacion: {
      type: DataTypes.DATEONLY,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    activo: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    first_entry: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
  },
  {
    sequelize: con_sequelize,
    modelName: "Usuario",
    tableName: "Usuarios",
    timestamps: false,
  }
);

Usuario.belongsTo(Rol, { foreignKey: "rol_id", as: "rol", });
Rol.hasMany(Usuario, { foreignKey: "rol_id", as: "usuarios", });

module.exports = Usuario;
