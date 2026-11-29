
const VentaController = {};

const VentaRepuesto = require("../models/VentaRepuesto.js");
const Presupuesto = require("../models/Presupuesto.js");
const Cliente = require("../models/Cliente.js");

const { Op } = require("sequelize");

// Obtener todas las ventas activas
VentaController.getVentas = async (req, res) => {
    try {
        const ventas = await VentaRepuesto.findAll({
            where: { activo: 0 },
            include: [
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

        res.status(200).json(ventas);

    } catch (error) {
        console.log("Error al obtener ventas:", error);
        res.status(500).json({
            mensaje: "Error al obtener las ventas",
        });
    }
};

// Obtener venta por ID
VentaController.getVentaById = async (req, res) => {
    try {
        const { id } = req.params;

        const venta = await VentaRepuesto.findByPk(id, {
            include: [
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

        if (venta && Number(venta.activo) === 0) {
            return res.status(200).json(venta);
        }

        return res.status(404).json({
            mensaje: "Venta no encontrada",
        });

    } catch (error) {
        console.log("Error al obtener venta:", error);
        res.status(500).json({
            mensaje: "Error al obtener la venta",
        });
    }
};

// Crear venta
VentaController.createVenta = async (req, res) => {
    try {
        const { presupuesto_id, fecha } = req.body;

        // Validar presupuesto obligatorio
        if (!presupuesto_id) {
            return res.status(400).json({
                mensaje: "El presupuesto es obligatorio",
            });
        }

        // Buscar presupuesto
        const presupuesto = await Presupuesto.findByPk(presupuesto_id);

        if (!presupuesto) {
            return res.status(404).json({
                mensaje: "Presupuesto no encontrado",
            });
        }

        // Validar que el presupuesto esté activo
        if (Number(presupuesto.activo) !== 0) {
            return res.status(400).json({
                mensaje: "El presupuesto no está activo",
            });
        }

        // Validar que el presupuesto esté pendiente
        if (
            String(presupuesto.estado).trim().toLowerCase() !== "pendiente"
        ) {
            return res.status(400).json({
                mensaje: "Solo se pueden registrar ventas de presupuestos pendientes",
            });
        }

        // Verificar si ya existe una venta activa asociada
        const ventaExistente = await VentaRepuesto.findOne({
            where: {
                presupuesto_id: presupuesto_id,
                activo: 0,
            },
        });

        if (ventaExistente) {
            return res.status(400).json({
                mensaje: "Este presupuesto ya tiene una venta registrada",
            });
        }

        // Crear venta
        const venta = await VentaRepuesto.create({
            presupuesto_id,
            fecha: fecha || new Date(),
            fecha_creacion: new Date(),
            fecha_actualizacion: new Date(),
            activo: 0,
        });

        res.status(201).json({
            mensaje: "Venta registrada correctamente",
            venta,
        });

    } catch (error) {
        console.log("Error al crear venta:", error);
        res.status(500).json({
            mensaje: "Error al registrar la venta",
        });
    }
};

// Actualizar venta
VentaController.updateVenta = async (req, res) => {
    try {
        const { id } = req.params;
        const { presupuesto_id, fecha } = req.body;

        // Buscar venta
        const venta = await VentaRepuesto.findByPk(id);

        if (!venta || Number(venta.activo) !== 0) {
            return res.status(404).json({
                mensaje: "Venta no encontrada",
            });
        }

        // Si se modifica el presupuesto
        if (presupuesto_id) {

            // Buscar nuevo presupuesto
            const presupuesto = await Presupuesto.findByPk(presupuesto_id);

            if (!presupuesto) {
                return res.status(404).json({
                    mensaje: "Presupuesto no encontrado",
                });
            }

            // Verificar que esté activo
            if (Number(presupuesto.activo) !== 0) {
                return res.status(400).json({
                    mensaje: "El presupuesto no está activo",
                });
            }

            // Verificar que esté pendiente
            if (
                String(presupuesto.estado).trim().toLowerCase() !== "pendiente"
            ) {
                return res.status(400).json({
                    mensaje: "Solo se pueden asociar presupuestos pendientes",
                });
            }

            // Verificar que no esté asociado a otra venta activa
            const ventaExistente = await VentaRepuesto.findOne({
                where: {
                    presupuesto_id: presupuesto_id,
                    activo: 0,
                    id_venta: {
                        [Op.ne]: id,
                    },
                },
            });

            if (ventaExistente) {
                return res.status(400).json({
                    mensaje: "Este presupuesto ya está asociado a otra venta",
                });
            }
        }

        // Actualizar venta
        await venta.update({
            presupuesto_id: presupuesto_id ?? venta.presupuesto_id,
            fecha: fecha ?? venta.fecha,
            fecha_actualizacion: new Date(),
        });

        res.status(200).json({
            mensaje: "Venta actualizada correctamente",
            venta,
        });

    } catch (error) {
        console.log("Error al actualizar venta:", error);
        res.status(500).json({
            mensaje: "Error al actualizar la venta",
        });
    }
};

// Eliminar venta
VentaController.deleteVenta = async (req, res) => {
    try {
        const { id } = req.params;

        const venta = await VentaRepuesto.findByPk(id);

        if (!venta || Number(venta.activo) !== 0) {
            return res.status(404).json({
                mensaje: "Venta no encontrada",
            });
        }

        await venta.update({
            activo: 1,
            fecha_actualizacion: new Date(),
        });

        res.status(200).json({
            mensaje: "Venta eliminada correctamente",
        });

    } catch (error) {
        console.log("Error al eliminar venta:", error);
        res.status(500).json({
            mensaje: "Error al eliminar la venta",
        });
    }
};

module.exports = VentaController;
