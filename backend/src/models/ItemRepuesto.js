const { DataTypes, Model } = require("sequelize");
const { con_sequelize } = require("../database/db");
const Repuesto = require("./Repuesto.js");
const Presupuesto = require("./Presupuesto.js");

class ItemRepuesto extends Model {}

ItemRepuesto.init(
  {
    id_item: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    cantidad: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    precio_unitario: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    precio_total: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    descuento: {
      type: DataTypes.DECIMAL(10, 2),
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
    repuesto_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
        references: {
            model: Repuesto,
            key: "id_repuesto",
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
    },
    presupuesto_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
        references: {
            model: Presupuesto,
            key: "id_presupuesto",
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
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
    modelName: "ItemRepuesto",
    tableName: "ItemRepuestos",
    timestamps: false,
  }
);

    Repuesto.hasMany(ItemRepuesto, { foreignKey: "repuesto_id", as: "items" });
    ItemRepuesto.belongsTo(Repuesto, { foreignKey: "repuesto_id", as: "repuesto" });

    Presupuesto.hasMany(ItemRepuesto, { foreignKey: "presupuesto_id", as: "items" });
    ItemRepuesto.belongsTo(Presupuesto, { foreignKey: "presupuesto_id", as: "presupuesto" });

module.exports = ItemRepuesto;