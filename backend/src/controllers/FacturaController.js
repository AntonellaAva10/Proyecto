
const FacturaController = {};

const Factura = require("../models/Factura.js");
const VentaRepuesto = require("../models/VentaRepuesto.js");
const Presupuesto = require("../models/Presupuesto.js");
const Servicio = require("../models/Servicio.js");
const Cliente = require("../models/Cliente.js");


FacturaController.getFacturas = async (req, res) => {
    try {
        const facturas = await Factura.findAll({
            where: { activo: 0 },
            include: [
                {
                    model: VentaRepuesto,
                    as: "venta",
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
                },
                {
                    model: Servicio,
                    as: "servicio",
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
                },
            ],
        });

        res.status(200).json(facturas);

    } catch (error) {
        console.log("Error al obtener facturas:", error);

        res.status(500).json({
            mensaje: "Error al obtener las facturas",
        });
    }
};


FacturaController.getFacturaById = async (req, res) => {
    try {
        const { id } = req.params;

        const factura = await Factura.findByPk(id, {
            include: [
                {
                    model: VentaRepuesto,
                    as: "venta",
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
                },
                {
                    model: Servicio,
                    as: "servicio",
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
                },
            ],
        });

        if (!factura || Number(factura.activo) !== 0) {
            return res.status(404).json({
                mensaje: "Factura no encontrada",
            });
        }

        res.status(200).json(factura);

    } catch (error) {
        console.log("Error al obtener factura:", error);

        res.status(500).json({
            mensaje: "Error al obtener la factura",
        });
    }
};


FacturaController.createFactura = async (req, res) => {
    try {
        const { venta_id, servicio_id, fecha, estado } = req.body;

        // Validar que exista al menos una venta o un servicio
        if (!venta_id && !servicio_id) {
            return res.status(400).json({
                mensaje: "La factura debe incluir una venta, un servicio o ambos",
            });
        }

        let clienteVenta = null;
        let clienteServicio = null;

        // Buscar venta si se envía
        if (venta_id) {
            const venta = await VentaRepuesto.findByPk(venta_id, {
                include: [
                    {
                        model: Presupuesto,
                        as: "presupuesto",
                    },
                ],
            });

            if (!venta || Number(venta.activo) !== 0) {
                return res.status(404).json({
                    mensaje: "Venta no encontrada o inactiva",
                });
            }

            if (!venta.presupuesto) {
                return res.status(400).json({
                    mensaje: "La venta no tiene un presupuesto asociado",
                });
            }

            clienteVenta = venta.presupuesto.cliente_id;
        }

        // Buscar servicio si se envía
        if (servicio_id) {
            const servicio = await Servicio.findByPk(servicio_id, {
                include: [
                    {
                        model: Presupuesto,
                        as: "presupuesto",
                    },
                ],
            });

            if (!servicio || Number(servicio.activo) !== 0) {
                return res.status(404).json({
                    mensaje: "Servicio no encontrado o inactivo",
                });
            }

            if (!servicio.presupuesto) {
                return res.status(400).json({
                    mensaje: "El servicio no tiene un presupuesto asociado",
                });
            }

            clienteServicio = servicio.presupuesto.cliente_id;
        }

        // Validar que ambos conceptos pertenezcan al mismo cliente
        if (
            clienteVenta !== null &&
            clienteServicio !== null &&
            Number(clienteVenta) !== Number(clienteServicio)
        ) {
            return res.status(400).json({
                mensaje: "La venta y el servicio deben pertenecer al mismo cliente",
            });
        }

        // Crear factura
        const factura = await Factura.create({
            venta_id: venta_id || null,
            servicio_id: servicio_id || null,
            fecha: fecha || new Date(),
            estado: estado || "pendiente",
            fecha_creacion: new Date(),
            fecha_actualizacion: new Date(),
            activo: 0,
        });

        res.status(201).json({
            mensaje: "Factura creada correctamente",
            factura,
        });

    } catch (error) {
        console.log("Error al crear factura:", error);

        res.status(500).json({
            mensaje: "Error al crear la factura",
        });
    }
};


FacturaController.updateFactura = async (req, res) => {
    try {
        const { id } = req.params;

        const {
            venta_id,
            servicio_id,
            fecha,
            estado,
        } = req.body;

        // Buscar factura
        const factura = await Factura.findByPk(id);

        if (!factura || Number(factura.activo) !== 0) {
            return res.status(404).json({
                mensaje: "Factura no encontrada",
            });
        }

        // Obtener los conceptos que tendrá la factura
        const nuevaVenta = venta_id !== undefined
            ? venta_id
            : factura.venta_id;

        const nuevoServicio = servicio_id !== undefined
            ? servicio_id
            : factura.servicio_id;

        // Validar que exista al menos un concepto
        if (!nuevaVenta && !nuevoServicio) {
            return res.status(400).json({
                mensaje: "La factura debe incluir una venta, un servicio o ambos",
            });
        }

        let clienteVenta = null;
        let clienteServicio = null;

        // Validar venta
        if (nuevaVenta) {
            const venta = await VentaRepuesto.findByPk(nuevaVenta, {
                include: [
                    {
                        model: Presupuesto,
                        as: "presupuesto",
                    },
                ],
            });

            if (!venta || Number(venta.activo) !== 0) {
                return res.status(404).json({
                    mensaje: "Venta no encontrada o inactiva",
                });
            }

            if (!venta.presupuesto) {
                return res.status(400).json({
                    mensaje: "La venta no tiene un presupuesto asociado",
                });
            }

            clienteVenta = venta.presupuesto.cliente_id;
        }

        // Validar servicio
        if (nuevoServicio) {
            const servicio = await Servicio.findByPk(nuevoServicio, {
                include: [
                    {
                        model: Presupuesto,
                        as: "presupuesto",
                    },
                ],
            });

            if (!servicio || Number(servicio.activo) !== 0) {
                return res.status(404).json({
                    mensaje: "Servicio no encontrado o inactivo",
                });
            }

            if (!servicio.presupuesto) {
                return res.status(400).json({
                    mensaje: "El servicio no tiene un presupuesto asociado",
                });
            }

            clienteServicio = servicio.presupuesto.cliente_id;
        }

        // Validar que ambos conceptos pertenezcan al mismo cliente
        if (
            clienteVenta !== null &&
            clienteServicio !== null &&
            Number(clienteVenta) !== Number(clienteServicio)
        ) {
            return res.status(400).json({
                mensaje: "La venta y el servicio deben pertenecer al mismo cliente",
            });
        }

        // Actualizar factura
        await factura.update({
            venta_id: nuevaVenta || null,
            servicio_id: nuevoServicio || null,
            fecha: fecha ?? factura.fecha,
            estado: estado ?? factura.estado,
            fecha_actualizacion: new Date(),
        });

        res.status(200).json({
            mensaje: "Factura actualizada correctamente",
            factura,
        });

    } catch (error) {
        console.log("Error al actualizar factura:", error);

        res.status(500).json({
            mensaje: "Error al actualizar la factura",
        });
    }
};


FacturaController.deleteFactura = async (req, res) => {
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

        res.status(200).json({
            mensaje: "Factura eliminada correctamente",
        });

    } catch (error) {
        console.log("Error al eliminar factura:", error);

        res.status(500).json({
            mensaje: "Error al eliminar la factura",
        });
    }
};


module.exports = FacturaController;
