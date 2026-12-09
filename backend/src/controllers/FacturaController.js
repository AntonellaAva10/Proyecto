const FacturaController = {};

const { con_sequelize } = require("../database/db");

const Factura = require("../models/Factura.js");
const ItemFactura = require("../models/ItemFactura.js");
const VentaRepuesto = require("../models/VentaRepuesto.js");
const Presupuesto = require("../models/Presupuesto.js");
const Servicio = require("../models/Servicio.js");
const Cliente = require("../models/Cliente.js");

const obtenerClienteUsuario = async (id_usuario) => {
    return await Cliente.findOne({
        where: {
            usuario_id: id_usuario,
            activo: 0,
        },
    });
};
// Verificar que el usuario sea administrador.

const validarAdministrador = (req, res) => {
    if (Number(req.context.rol_id) !== 3) {
        res.status(403).json({
            mensaje: "No tenés permisos para realizar esta operación",
        });

        return false;
    }

    return true;
};


// Obtener los clientes relacionados con una factura.

const obtenerClientesFactura = (factura) => {
    return [
        factura.venta?.presupuesto?.cliente_id,
        factura.servicio?.presupuesto?.cliente_id,
    ].filter((id) => id !== null && id !== undefined);
};


// Validar que los ítems tengan datos correctos y calcular el subtotal de la factura.

const validarItems = (items) => {
    if (!Array.isArray(items) || items.length === 0) {
        throw new Error(
            "La factura debe contener al menos un ítem"
        );
    }

    let subtotalFactura = 0;

    const itemsValidados = items.map((item) => {
        const {
            descripcion,
            tipo,
            cantidad,
            precio_unitario,
        } = item;

        const cantidadNum = Number(cantidad);
        const precioNum = Number(precio_unitario);

        if (
            typeof descripcion !== "string" ||
            !descripcion.trim()
        ) {
            throw new Error(
                "Cada ítem debe tener una descripción"
            );
        }

        if (
            !["repuesto", "mano_obra", "otro"].includes(tipo)
        ) {
            throw new Error("Tipo de ítem inválido");
        }

        if (
            !Number.isFinite(cantidadNum) ||
            cantidadNum <= 0
        ) {
            throw new Error(
                "La cantidad debe ser mayor a cero"
            );
        }

        if (
            !Number.isFinite(precioNum) ||
            precioNum < 0
        ) {
            throw new Error(
                "El precio unitario no puede ser negativo"
            );
        }

        const subtotal = Number(
            (cantidadNum * precioNum).toFixed(2)
        );

        subtotalFactura += subtotal;

        return {
            descripcion: descripcion.trim(),
            tipo,
            cantidad: cantidadNum,
            precio_unitario: precioNum,
            subtotal,
            activo: 0,
            fecha_creacion: new Date(),
            fecha_actualizacion: new Date(),
        };
    });

    subtotalFactura = Number(
        subtotalFactura.toFixed(2)
    );

    return {
        itemsValidados,
        subtotalFactura,
    };
};
// Validar que la venta y el servicio existan y pertenezcan al mismo cliente, si ambos están presentes.

const validarConceptos = async (
    venta_id,
    servicio_id,
    transaction
) => {
    if (!venta_id && !servicio_id) {
        throw new Error(
            "La factura debe incluir una venta, un servicio o ambos"
        );
    }

    let clienteVenta = null;
    let clienteServicio = null;

    if (venta_id) {
        const venta = await VentaRepuesto.findByPk(venta_id, {
            include: [
                {
                    model: Presupuesto,
                    as: "presupuesto",
                },
            ],
            transaction,
        });

        if (!venta || Number(venta.activo) !== 0) {
            throw new Error(
                "Venta no encontrada o inactiva"
            );
        }

        if (!venta.presupuesto) {
            throw new Error(
                "La venta no tiene un presupuesto asociado"
            );
        }

        clienteVenta = venta.presupuesto.cliente_id;
    }

    if (servicio_id) {
        const servicio = await Servicio.findByPk(servicio_id, {
            include: [
                {
                    model: Presupuesto,
                    as: "presupuesto",
                },
            ],
            transaction,
        });

        if (!servicio || Number(servicio.activo) !== 0) {
            throw new Error(
                "Servicio no encontrado o inactivo"
            );
        }

        if (!servicio.presupuesto) {
            throw new Error(
                "El servicio no tiene un presupuesto asociado"
            );
        }

        clienteServicio = servicio.presupuesto.cliente_id;
    }

    if (
        clienteVenta !== null &&
        clienteServicio !== null &&
        Number(clienteVenta) !== Number(clienteServicio)
    ) {
        throw new Error(
            "La venta y el servicio deben pertenecer al mismo cliente"
        );
    }
};


// Opciones de relaciones para consultar una factura.

const incluirRelacionesFactura = [
    {
        model: VentaRepuesto,
        as: "venta",
        required: false,
        include: [
            {
                model: Presupuesto,
                as: "presupuesto",
                required: false,
                include: [
                    {
                        model: Cliente,
                        as: "cliente",
                    },
                ],
            },
        ],
    },
    {
        model: Servicio,
        as: "servicio",
        required: false,
        include: [
            {
                model: Presupuesto,
                as: "presupuesto",
                required: false,
                include: [
                    {
                        model: Cliente,
                        as: "cliente",
                    },
                ],
            },
        ],
    },
    {
        model: ItemFactura,
        as: "items",
        where: {
            activo: 0,
        },
        required: false,
    },
];

FacturaController.getFacturas = async (req, res) => {
    try {
        const facturas = await Factura.findAll({
            where: {
                activo: 0,
            },
            include: incluirRelacionesFactura,
            order: [["fecha_creacion", "DESC"]],
        });

        return res.status(200).json(facturas);

    } catch (error) {
        console.log("Error al obtener facturas:", error);

        return res.status(500).json({
            mensaje: "Error al obtener las facturas",
        });
    }
};

FacturaController.getFacturaById = async (req, res) => {
    try {
        const { id } = req.params;

        const factura = await Factura.findByPk(id, {
            include: incluirRelacionesFactura,
        });

        if (!factura || Number(factura.activo) !== 0) {
            return res.status(404).json({
                mensaje: "Factura no encontrada",
            });
        }

        return res.status(200).json(factura);

    } catch (error) {
        console.log("Error al obtener factura:", error);

        return res.status(500).json({
            mensaje: "Error al obtener la factura",
        });
    }
};

FacturaController.createFactura = async (req, res) => {
    if (!validarAdministrador(req, res)) return;

    let transaction;

    try {
        transaction = await con_sequelize.transaction();

        const {
            venta_id,
            servicio_id,
            fecha,
            estado,
            items,
        } = req.body;

        // Validar venta y servicio.
        await validarConceptos(
            venta_id,
            servicio_id,
            transaction
        );

        // Validar ítems y calcular importes.
        const {
            itemsValidados,
            subtotalFactura,
        } = validarItems(items);

        // Crear factura.
        const factura = await Factura.create(
            {
                venta_id: venta_id || null,
                servicio_id: servicio_id || null,
                fecha: fecha || new Date(),
                estado: estado || "pendiente",
                subtotal: subtotalFactura,
                total: subtotalFactura,
                fecha_creacion: new Date(),
                fecha_actualizacion: new Date(),
                activo: 0,
            },
            { transaction }
        );

        // Crear detalle de la factura.
        await ItemFactura.bulkCreate(
            itemsValidados.map((item) => ({
                ...item,
                factura_id: factura.id_factura,
            })),
            { transaction }
        );

        await transaction.commit();

        return res.status(201).json({
            mensaje: "Factura creada correctamente",
            factura,
            subtotal: subtotalFactura,
            total: subtotalFactura,
        });

    } catch (error) {
        if (transaction) {
            await transaction.rollback();
        }

        console.log("Error al crear factura:", error);

        return res.status(400).json({
            mensaje: error.message || "Error al crear la factura",
        });
    }
};

FacturaController.updateFactura = async (req, res) => {
    if (!validarAdministrador(req, res)) return;

    let transaction;

    try {
        transaction = await con_sequelize.transaction();

        const { id } = req.params;

        const {
            venta_id,
            servicio_id,
            fecha,
            estado,
            items,
        } = req.body;

        const factura = await Factura.findByPk(id, {
            transaction,
        });

        if (!factura || Number(factura.activo) !== 0) {
            await transaction.rollback();

            return res.status(404).json({
                mensaje: "Factura no encontrada",
            });
        }

        // Conservar relaciones existentes si no se envían.
        const nuevaVenta =
            venta_id !== undefined
                ? venta_id
                : factura.venta_id;

        const nuevoServicio =
            servicio_id !== undefined
                ? servicio_id
                : factura.servicio_id;

        await validarConceptos(
            nuevaVenta,
            nuevoServicio,
            transaction
        );

        const datosActualizar = {
            venta_id: nuevaVenta || null,
            servicio_id: nuevoServicio || null,
            fecha: fecha ?? factura.fecha,
            estado: estado ?? factura.estado,
            fecha_actualizacion: new Date(),
        };

        // Si se envían ítems, reemplazar el detalle anterior.
        if (items !== undefined) {
            const {
                itemsValidados,
                subtotalFactura,
            } = validarItems(items);

            // Dar de baja los ítems anteriores.
            await ItemFactura.update(
                {
                    activo: 1,
                    fecha_actualizacion: new Date(),
                },
                {
                    where: {
                        factura_id: factura.id_factura,
                        activo: 0,
                    },
                    transaction,
                }
            );

            // Registrar los nuevos ítems.
            await ItemFactura.bulkCreate(
                itemsValidados.map((item) => ({
                    ...item,
                    factura_id: factura.id_factura,
                })),
                { transaction }
            );

            datosActualizar.subtotal = subtotalFactura;
            datosActualizar.total = subtotalFactura;
        }

        await factura.update(
            datosActualizar,
            { transaction }
        );

        await transaction.commit();

        return res.status(200).json({
            mensaje: "Factura actualizada correctamente",
            factura,
        });

    } catch (error) {
        if (transaction) {
            await transaction.rollback();
        }

        console.log("Error al actualizar factura:", error);

        return res.status(400).json({
            mensaje: error.message || "Error al actualizar la factura",
        });
    }
};

FacturaController.deleteFactura = async (req, res) => {
    if (!validarAdministrador(req, res)) return;

    try {
        const { id } = req.params;

        const factura = await Factura.findByPk(id);

        if (!factura || Number(factura.activo) !== 0) {
            return res.status(404).json({
                mensaje: "Factura no encontrada",
            });
        }

        await factura.update({
            activo: 1,
            fecha_actualizacion: new Date(),
        });

        return res.status(200).json({
            mensaje: "Factura eliminada correctamente",
        });

    } catch (error) {
        console.log("Error al eliminar factura:", error);

        return res.status(500).json({
            mensaje: "Error al eliminar la factura",
        });
    }
};


module.exports = FacturaController;
