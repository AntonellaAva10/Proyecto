
const RepuestoController = {};

const Repuesto = require("../models/Repuesto.js");

// Obtener todos los repuestos activos
RepuestoController.getRepuestos = async (req, res) => {
    try {
        const repuestos = await Repuesto.findAll({
        where: { activo: 0 },
        });

        res.status(200).json(repuestos);
    } catch (error) {
        console.error("Error al obtener repuestos:", error);
        res.status(500).json({ error: "Error al obtener repuestos" });
    }
    };

    // Obtener un repuesto por ID
    RepuestoController.getRepuestoById = async (req, res) => {
    try {
        const { id } = req.params;

        const repuesto = await Repuesto.findOne({
        where: {
            id_repuesto: id,
            activo: 0,
        },
        });

        if (!repuesto) {
        return res.status(404).json({ error: "Repuesto no encontrado" });
        }

        res.status(200).json(repuesto);
    } catch (error) {
        console.error("Error al obtener repuesto:", error);
        res.status(500).json({ error: "Error al obtener repuesto" });
    }
    };

    // Crear un repuesto
    RepuestoController.createRepuesto = async (req, res) => {
    try {
        const {
        external_ref,
        nombre,
        marca,
        modelo,
        origen,
        estado,
        status,
        precio,
        precio_venta,
        } = req.body;

        if (
        !external_ref ||
        !nombre ||
        !marca ||
        !modelo ||
        !origen ||
        !estado ||
        !status ||
        precio === undefined ||
        precio === null ||
        precio_venta === undefined ||
        precio_venta === null
        ) {
        return res.status(400).json({
            error: "Faltan datos obligatorios",
        });
        }

        if (
        !Number.isInteger(Number(precio)) ||
        !Number.isInteger(Number(precio_venta)) ||
        Number(precio) < 0 ||
        Number(precio_venta) < 0
        ) {
        return res.status(400).json({
            error: "Los precios deben ser números enteros mayores o iguales a cero",
        });
        }

        const newRepuesto = await Repuesto.create({
        external_ref,
        nombre,
        marca,
        modelo,
        origen,
        estado,
        status,
        precio: Number(precio),
        precio_venta: Number(precio_venta),
        });

        res.status(201).json({
        message: "Repuesto creado con éxito",
        data: newRepuesto,
        });
    } catch (error) {
        console.error("Error al crear repuesto:", error);
        res.status(500).json({ error: "Error al crear repuesto" });
    }
    };

    // Actualizar un repuesto
    RepuestoController.updateRepuesto = async (req, res) => {
    try {
        const { id } = req.params;

        const {
        external_ref,
        nombre,
        marca,
        modelo,
        origen,
        estado,
        status,
        precio,
        precio_venta,
        } = req.body;

        const repuesto = await Repuesto.findOne({
        where: {
            id_repuesto: id,
            activo: 0,
        },
        });

        if (!repuesto) {
        return res.status(404).json({ error: "Repuesto no encontrado" });
        }

        if (
        precio !== undefined &&
        (!Number.isInteger(Number(precio)) || Number(precio) < 0)
        ) {
        return res.status(400).json({
            error: "El precio debe ser un número entero mayor o igual a cero",
        });
        }

        if (
        precio_venta !== undefined &&
        (!Number.isInteger(Number(precio_venta)) || Number(precio_venta) < 0)
        ) {
        return res.status(400).json({
            error: "El precio de venta debe ser un número entero mayor o igual a cero",
        });
        }

        await repuesto.update({
        external_ref,
        nombre,
        marca,
        modelo,
        origen,
        estado,
        status,
        precio: precio !== undefined ? Number(precio) : undefined,
        precio_venta:
            precio_venta !== undefined ? Number(precio_venta) : undefined,
        fecha_actualizacion: new Date(),
        });

        res.status(200).json({
        message: "Repuesto actualizado correctamente",
        data: repuesto,
        });
    } catch (error) {
        console.error("Error al actualizar repuesto:", error);
        res.status(500).json({ error: "Error al actualizar repuesto" });
    }
    };

    // Desactivar un repuesto
    RepuestoController.deleteRepuesto = async (req, res) => {
    try {
        const { id } = req.params;

        const repuesto = await Repuesto.findOne({
        where: {
            id_repuesto: id,
            activo: 0,
        },
        });

        if (!repuesto) {
        return res.status(404).json({ error: "Repuesto no encontrado" });
        }

        await repuesto.update({
        activo: 1,
        fecha_actualizacion: new Date(),
        });

        res.status(200).json({
        message: "Repuesto desactivado correctamente",
        });
    } catch (error) {
        console.error("Error al desactivar repuesto:", error);
        res.status(500).json({ error: "Error al desactivar repuesto" });
    }
};

module.exports = RepuestoController;
