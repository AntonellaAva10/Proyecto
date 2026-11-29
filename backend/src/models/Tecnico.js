const { DataTypes, Model } = require("sequelize");
const { con_sequelize } = require("../database/db");
const Usuario = require("./Usuario");

class Tecnico extends Model {}

Tecnico.init(
  {
    id_tecnico: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    usuario_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: Usuario,
        key: "id_usuario",
      },
      onUpdate: "CASCADE",
      onDelete: "RESTRICT",
    },
    nombre: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    apellido: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    direccion: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    mail: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    telefono: {
      type: DataTypes.INTEGER(20),
      allowNull: false,
    },
    activo: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
  },
  {
    sequelize: con_sequelize,
    modelName: "Tecnico",
    tableName: "Tecnicos",
    timestamps: false,
  }
);

Tecnico.belongsTo(Usuario, { foreignKey: "usuario_id", as: "usuario", });

Usuario.hasOne(Tecnico, { foreignKey: "usuario_id", as: "tecnico", });

module.exports = Tecnico;
