const { DataTypes, Model } = require("sequelize");
const { con_sequelize } = require("../database/db");
const Usuario = require("./Usuario.js");

class Cliente extends Model {}

Cliente.init(
  {
    id_cliente: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    usuario_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      unique: true,
      references: {
        model: Usuario,
        key: "id_usuario",
      },
      onUpdate: "CASCADE",
      onDelete: "SET NULL",
},
    razon_social: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    direccion: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    contacto: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    cuit: {
      type: DataTypes.STRING(11),
      allowNull: false,
    },
    situacion_fiscal: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    fecha_creacion: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    fecha_actualizacion: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    activo: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
  },
  {
    sequelize: con_sequelize,
    modelName: "Cliente",
    tableName: "clientes",
    timestamps: false,
  }
);

Cliente.belongsTo(Usuario, { foreignKey: "usuario_id", as: "usuario" });
Usuario.hasOne(Cliente, { foreignKey: "usuario_id", as: "cliente" });

module.exports = Cliente;
