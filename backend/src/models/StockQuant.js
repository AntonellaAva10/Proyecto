
const { DataTypes, Model } = require("sequelize");
const { con_sequelize } = require("../database/db");
const Repuesto = require("./Repuesto.js");
const Location = require("./StockLocation.js");

class StockQuant extends Model {}

StockQuant.init(
  {
    id_quant: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    repuesto_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: Repuesto,
        key: "id_repuesto",
      },
    },
    location_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: Location,
        key: "id_location",
      },
    },
    quantity: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      validate: {
        min: 0,
        isInt: true,
      },
    },
    lote: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    descripcion: {
      type: DataTypes.STRING(100),
      allowNull: true,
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
    modelName: "StockQuant",
    tableName: "StockQuants",
    timestamps: false,
  }
);

// Relación con Repuesto
StockQuant.belongsTo(Repuesto, {
  foreignKey: "repuesto_id",
  as: "repuesto",
});

Repuesto.hasMany(StockQuant, {
  foreignKey: "repuesto_id",
  as: "stock_quants",
});

// Relación con StockLocation
StockQuant.belongsTo(Location, {
  foreignKey: "location_id",
  as: "location",
});

Location.hasMany(StockQuant, {
  foreignKey: "location_id",
  as: "stock_quants",
});

module.exports = StockQuant;
