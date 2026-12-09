const ItemRepuestoController = {};

const { Op } = require("sequelize");
const { con_sequelize } = require("../database/db");

const ItemRepuesto = require("../models/ItemRepuesto.js");
const Repuesto = require("../models/Repuesto.js");
const Presupuesto = require("../models/Presupuesto.js");
const Cliente = require("../models/Cliente.js");

// Obtener el cliente asociado al usuario autenticado
const obtenerCliente = async (id_usuario) => {
    return await Cliente.findOne({
        where: {
        usuario_id: id_usuario,
        activo: 0,
        },
    });
    };

    // Calcular y actualizar el total del presupuesto
    const actualizarTotalPresupuesto = async (presupuesto_id, transaction) => {
    const items = await ItemRepuesto.findAll({
        where: {
        presupuesto_id,
        activo: 0,
        },
        transaction,
    });

    const costo_total = items.reduce(
        (total, item) => total + Number(item.precio_total),
        0
    );

    const presupuesto = await Presupuesto.findByPk(presupuesto_id, {
        transaction,
    });

    if (presupuesto) {
        await presupuesto.update(
        {
            costo_total,
            fecha_actualizacion: new Date(),
        },
        { transaction }
        );
    }
    };

    // Obtener todos los ítems de repuestos
    ItemRepuestoController.getItemRepuestos = async (req, res) => {
    try {
        const wherePresupuesto = {};

        // Cliente: consultar únicamente sus propios presupuestos
        if (req.context.rol_id === 1) {
        const cliente = await obtenerCliente(req.context.id_usuario);

        if (!cliente) {
            return res.status(200).json([]);
        }

        wherePresupuesto.cliente_id = cliente.id_cliente;
        wherePresupuesto.activo = 0;
        }

        const items = await ItemRepuesto.findAll({
        where: { activo: 0 },
        include: [
            {
            model: Repuesto,
            as: "repuesto",
            },
            {
            model: Presupuesto,
            as: "presupuesto",
            where: Object.keys(wherePresupuesto).length
                ? wherePresupuesto
                : undefined,
            required: req.context.rol_id === 1,
            },
        ],
        });

        res.status(200).json(items);
    } catch (error) {
        console.error("Error al obtener ítems de repuestos:", error);
        res.status(500).json({
        error: "Error al obtener ítems de repuestos",
        });
    }
    };

    // Obtener un ítem por ID
    ItemRepuestoController.getItemRepuestoById = async (req, res) => {
    try {
        const { id } = req.params;

        const item = await ItemRepuesto.findOne({
        where: {
            id_item: id,
            activo: 0,
        },
        include: [
            {
            model: Repuesto,
            as: "repuesto",
            },
            {
            model: Presupuesto,
            as: "presupuesto",
            include: [
                {
                model: Cliente,
                as: "cliente",
                },
            ],
            },
        ],
        });

        if (!item) {
        return res.status(404).json({
            error: "Ítem de repuesto no encontrado",
        });
        }

        // Verificar que el cliente consulte un presupuesto propio
        if (req.context.rol_id === 1) {
        const cliente = await obtenerCliente(req.context.id_usuario);

        if (
            !cliente ||
            !item.presupuesto ||
            item.presupuesto.cliente_id !== cliente.id_cliente
        ) {
            return res.status(403).json({
            error: "No tenés permiso para consultar este ítem",
            });
        }
        }

        res.status(200).json(item);
    } catch (error) {
        console.error("Error al obtener ítem de repuesto:", error);
        res.status(500).json({
        error: "Error al obtener ítem de repuesto",
        });
    }
    };

    // Crear un ítem de repuesto
    ItemRepuestoController.createItemRepuesto = async (req, res) => {
    const transaction = await con_sequelize.transaction();

    try {
        const { presupuesto_id, repuesto_id, cantidad, descuento = 0 } = req.body;

        // Solo técnico y administrador pueden crear ítems
        if (![2, 3].includes(Number(req.context.rol_id))) {
        await transaction.rollback();
        return res.status(403).json({
            error: "No tenés permiso para crear ítems de repuestos",
        });
        }

        if (
        !presupuesto_id ||
        !repuesto_id ||
        cantidad === undefined ||
        cantidad === null
        ) {
        await transaction.rollback();
        return res.status(400).json({
            error: "Faltan datos obligatorios",
        });
        }

        const cantidadNum = Number(cantidad);
        const descuentoNum = Number(descuento);

        if (!Number.isInteger(cantidadNum) || cantidadNum <= 0) {
        await transaction.rollback();
        return res.status(400).json({
            error: "La cantidad debe ser un entero mayor a cero",
        });
        }

        if (
        !Number.isFinite(descuentoNum) ||
        descuentoNum < 0
        ) {
        await transaction.rollback();
        return res.status(400).json({
            error: "El descuento debe ser un importe válido mayor o igual a cero",
        });
        }

        const presupuesto = await Presupuesto.findOne({
        where: {
            id_presupuesto: presupuesto_id,
            activo: 0,
        },
        transaction,
        });

        if (!presupuesto) {
        await transaction.rollback();
        return res.status(404).json({
            error: "Presupuesto no encontrado o inactivo",
        });
        }

        const repuesto = await Repuesto.findOne({
        where: {
            id_repuesto: repuesto_id,
            activo: 0,
        },
        transaction,
        });

        if (!repuesto) {
        await transaction.rollback();
        return res.status(404).json({
            error: "Repuesto no encontrado o inactivo",
        });
        }

        const precio_unitario = Number(repuesto.precio_venta);

        if (!Number.isFinite(precio_unitario) || precio_unitario < 0) {
        await transaction.rollback();
        return res.status(400).json({
            error: "El precio de venta del repuesto no es válido",
        });
        }

        const subtotal = cantidadNum * precio_unitario;

        if (descuentoNum > subtotal) {
        await transaction.rollback();
        return res.status(400).json({
            error: "El descuento no puede superar el subtotal",
        });
        }

        const precio_total = subtotal - descuentoNum;

        const newItem = await ItemRepuesto.create(
        {
            presupuesto_id,
            repuesto_id,
            cantidad: cantidadNum,
            precio_unitario,
            precio_total,
            descuento: descuentoNum,
        },
        { transaction }
        );

        await actualizarTotalPresupuesto(
        presupuesto_id,
        transaction
        );

        await transaction.commit();

        res.status(201).json({
        message: "Ítem de repuesto agregado al presupuesto",
        data: newItem,
        });
    } catch (error) {
        await transaction.rollback();

        console.error("Error al crear ítem de repuesto:", error);
        res.status(500).json({
        error: "Error al crear ítem de repuesto",
        });
    }
    };

    // Actualizar un ítem de repuesto
    ItemRepuestoController.updateItemRepuesto = async (req, res) => {
    const transaction = await con_sequelize.transaction();

    try {
        const { id } = req.params;
        const { cantidad, descuento } = req.body;

        if (![2, 3].includes(Number(req.context.rol_id))) {
        await transaction.rollback();
        return res.status(403).json({
            error: "No tenés permiso para modificar ítems de repuestos",
        });
        }

        const item = await ItemRepuesto.findOne({
        where: {
            id_item: id,
            activo: 0,
        },
        transaction,
        });

        if (!item) {
        await transaction.rollback();
        return res.status(404).json({
            error: "Ítem de repuesto no encontrado",
        });
        }

        const cantidadNum =
        cantidad !== undefined ? Number(cantidad) : item.cantidad;

        const descuentoNum =
        descuento !== undefined
            ? Number(descuento)
            : Number(item.descuento);

        if (!Number.isInteger(cantidadNum) || cantidadNum <= 0) {
        await transaction.rollback();
        return res.status(400).json({
            error: "La cantidad debe ser un entero mayor a cero",
        });
        }

        if (!Number.isFinite(descuentoNum) || descuentoNum < 0) {
        await transaction.rollback();
        return res.status(400).json({
            error: "El descuento debe ser un importe válido mayor o igual a cero",
        });
        }

        // Se conserva el precio histórico del ítem
        const precio_unitario = Number(item.precio_unitario);
        const subtotal = cantidadNum * precio_unitario;

        if (descuentoNum > subtotal) {
        await transaction.rollback();
        return res.status(400).json({
            error: "El descuento no puede superar el subtotal",
        });
        }

        const precio_total = subtotal - descuentoNum;

        await item.update(
        {
            cantidad: cantidadNum,
            descuento: descuentoNum,
            precio_total,
            fecha_actualizacion: new Date(),
        },
        { transaction }
        );

        await actualizarTotalPresupuesto(
        item.presupuesto_id,
        transaction
        );

        await transaction.commit();

        res.status(200).json({
        message: "Ítem de repuesto actualizado correctamente",
        data: item,
        });
    } catch (error) {
        await transaction.rollback();

        console.error("Error al actualizar ítem de repuesto:", error);
        res.status(500).json({
        error: "Error al actualizar ítem de repuesto",
        });
    }
    };

    // Desactivar un ítem de repuesto
    ItemRepuestoController.deleteItemRepuesto = async (req, res) => {
    const transaction = await con_sequelize.transaction();

    try {
        const { id } = req.params;

        if (![2, 3].includes(Number(req.context.rol_id))) {
        await transaction.rollback();
        return res.status(403).json({
            error: "No tenés permiso para desactivar ítems de repuestos",
        });
        }

        const item = await ItemRepuesto.findOne({
        where: {
            id_item: id,
            activo: 0,
        },
        transaction,
        });

        if (!item) {
        await transaction.rollback();
        return res.status(404).json({
            error: "Ítem de repuesto no encontrado",
        });
        }

        await item.update(
        {
            activo: 1,
            fecha_actualizacion: new Date(),
        },
        { transaction }
        );

        await actualizarTotalPresupuesto(
        item.presupuesto_id,
        transaction
        );

        await transaction.commit();

        res.status(200).json({
        message: "Ítem de repuesto desactivado correctamente",
        });
    } catch (error) {
        await transaction.rollback();

        console.error("Error al desactivar ítem de repuesto:", error);
        res.status(500).json({
        error: "Error al desactivar ítem de repuesto",
        });
    }
};

module.exports = ItemRepuestoController;
