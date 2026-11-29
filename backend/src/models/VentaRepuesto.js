const { DataTypes, Model } = require("sequelize");
const { con_sequelize } = require("../database/db");
const Presupuesto = require("./Presupuesto.js");

class VentaRepuesto extends Model {}

VentaRepuesto.init(
    {
    id_venta: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    fecha: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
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
    presupuesto_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: Presupuesto,
            key: "id_presupuesto",
        },
        onUpdate: "CASCADE",
        onDelete: "RESTRICT",
    },
    activo: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
    },
},
{
    sequelize: con_sequelize,
    modelName: "VentaRepuesto",
    tableName: "VentaRepuestos",
    timestamps: false,
}
);

VentaRepuesto.belongsTo(Presupuesto, { foreignKey: "presupuesto_id", as: "presupuesto" });
Presupuesto.hasMany(VentaRepuesto, { foreignKey: "presupuesto_id", as: "ventas" });

module.exports = VentaRepuesto;