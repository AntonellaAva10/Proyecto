const { DataTypes, Model } = require("sequelize");
const { con_sequelize } = require("../database/db");
const Factura = require("./Factura.js");

class ItemFactura extends Model {}

ItemFactura.init(
    {
        id_item_factura: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        },
        descripcion: {
        type: DataTypes.STRING(255),
        allowNull: false,
        },
        tipo: {
        type: DataTypes.ENUM("repuesto", "mano_obra", "otro"),
        allowNull: false,
        },
        cantidad: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        },
        precio_unitario: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        },
        subtotal: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        },
        factura_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: Factura,
            key: "id_factura",
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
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
        modelName: "ItemFactura",
        tableName: "ItemFacturas",
        timestamps: false,
    }
    );

    Factura.hasMany(ItemFactura, {
    foreignKey: "factura_id",
    as: "items",
    });

    ItemFactura.belongsTo(Factura, {
    foreignKey: "factura_id",
    as: "factura",
});

module.exports = ItemFactura;
