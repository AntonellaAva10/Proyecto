const { DataTypes, Model } = require("sequelize");
const { con_sequelize } = require("../database/db");

const VentaRepuesto = require("./VentaRepuesto.js");
const Servicio = require("./Servicio.js");

class Factura extends Model {}

Factura.init(
    {
        id_factura: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
        },

        fecha: {
            type: DataTypes.DATEONLY,
            allowNull: false,
            defaultValue: DataTypes.NOW,
        },

        estado: {
            type: DataTypes.STRING(100),
            allowNull: false,
            defaultValue: "pendiente",
        },

        venta_id: {
            type: DataTypes.INTEGER,
            allowNull: true,
            references: {
                model: VentaRepuesto,
                key: "id_venta",
            },
            onUpdate: "CASCADE",
            onDelete: "RESTRICT",
        },

        servicio_id: {
            type: DataTypes.INTEGER,
            allowNull: true,
            references: {
                model: Servicio,
                key: "id_servicio",
            },
            onUpdate: "CASCADE",
            onDelete: "RESTRICT",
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
        modelName: "Factura",
        tableName: "Facturas",
        timestamps: false,
    }
);

// ==========================================
// Relaciones
// ==========================================

VentaRepuesto.hasMany(Factura, {
    foreignKey: "venta_id",
    as: "facturas",
});

Factura.belongsTo(VentaRepuesto, {
    foreignKey: "venta_id",
    as: "venta",
});

Servicio.hasMany(Factura, {
    foreignKey: "servicio_id",
    as: "facturas",
});

Factura.belongsTo(Servicio, {
    foreignKey: "servicio_id",
    as: "servicio",
});

module.exports = Factura;