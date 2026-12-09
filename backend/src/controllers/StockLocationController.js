const StockLocationController = {};
const Location = require("../models/StockLocation.js");

// Obtener todas las ubicaciones activas
StockLocationController.getStockLocations = async (req, res) => {
    try {
        const locations = await Location.findAll({
        where: { activo: 0 },
        });

        res.status(200).json(locations);
    } catch (error) {
        console.error("Error al obtener ubicaciones:", error);
        res.status(500).json({ error: "Error al obtener ubicaciones" });
    }
    };

    // Obtener una ubicación por ID
    StockLocationController.getStockLocationById = async (req, res) => {
    try {
        const { id } = req.params;

        const location = await Location.findOne({
        where: {
            id_location: id,
            activo: 0,
        },
        });

        if (!location) {
        return res.status(404).json({ error: "Ubicación no encontrada" });
        }

        res.status(200).json(location);
    } catch (error) {
        console.error("Error al obtener ubicación:", error);
        res.status(500).json({ error: "Error al obtener ubicación" });
    }
    };

    // Crear una ubicación
    StockLocationController.createStockLocation = async (req, res) => {
    try {
        const { nombre, tipo, descripcion } = req.body;

        if (!nombre || !tipo) {
        return res.status(400).json({
            error: "Faltan datos obligatorios",
        });
        }

        const newLocation = await Location.create({
        nombre,
        tipo,
        descripcion,
        });

        res.status(201).json({
        message: "Ubicación creada con éxito",
        data: newLocation,
        });
    } catch (error) {
        console.error("Error al crear ubicación:", error);
        res.status(500).json({ error: "Error al crear ubicación" });
    }
    };

    // Actualizar una ubicación
    StockLocationController.updateStockLocation = async (req, res) => {
    try {
        const { id } = req.params;
        const { nombre, tipo, descripcion } = req.body;

        const location = await Location.findOne({
        where: {
            id_location: id,
            activo: 0,
        },
        });

        if (!location) {
        return res.status(404).json({ error: "Ubicación no encontrada" });
        }

        await location.update({
        nombre,
        tipo,
        descripcion,
        fecha_actualizacion: new Date(),
        });

        res.status(200).json({
        message: "Ubicación actualizada correctamente",
        data: location,
        });
    } catch (error) {
        console.error("Error al actualizar ubicación:", error);
        res.status(500).json({ error: "Error al actualizar ubicación" });
    }
    };

    // Desactivar una ubicación
    StockLocationController.deleteStockLocation = async (req, res) => {
    try {
        const { id } = req.params;

        const location = await Location.findOne({
        where: {
            id_location: id,
            activo: 0,
        },
        });

        if (!location) {
        return res.status(404).json({ error: "Ubicación no encontrada" });
        }

        await location.update({
        activo: 1,
        fecha_actualizacion: new Date(),
        });

        res.status(200).json({
        message: "Ubicación desactivada correctamente",
        });
    } catch (error) {
        console.error("Error al desactivar ubicación:", error);
        res.status(500).json({ error: "Error al desactivar ubicación" });
    }
};

module.exports = StockLocationController;
