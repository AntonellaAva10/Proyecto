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
    nombre: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    marca: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    modelo: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    origen: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    estado: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    status: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    precio: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    precio_venta: {
      type: DataTypes.INTEGER,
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
    modelName: "StockQuant",
    tableName: "StockQuants",
    timestamps: false,
  }
);

StockQuant.belongsTo(Repuesto, { foreignKey: "repuesto_id", as: "repuesto" });
Repuesto.hasMany(StockQuant, { foreignKey: "repuesto_id", as: "stock_quants" });

StockQuant.belongsTo(Location, { foreignKey: "location_id", as: "location" });
Location.hasMany(StockQuant, { foreignKey: "location_id", as: "locations" });

module.exports = StockQuant;