
const StockQuantController = {};

const StockQuant = require("../models/StockQuant.js");
const Repuesto = require("../models/Repuesto.js");
const Location = require("../models/StockLocation.js");

// Obtener todos los registros de stock activos
StockQuantController.getStockQuants = async (req, res) => {
  try {
    const stock = await StockQuant.findAll({
      where: { activo: 0 },
      include: [
        {
          model: Repuesto,
          as: "repuesto",
        },
        {
          model: Location,
          as: "location",
        },
      ],
    });

    res.status(200).json(stock);
  } catch (error) {
    console.error("Error al obtener stock:", error);
    res.status(500).json({ error: "Error al obtener stock" });
  }
};

// Obtener un registro de stock por ID
StockQuantController.getStockQuantById = async (req, res) => {
  try {
    const { id } = req.params;

    const stock = await StockQuant.findOne({
      where: {
        id_quant: id,
        activo: 0,
      },
      include: [
        {
          model: Repuesto,
          as: "repuesto",
        },
        {
          model: Location,
          as: "location",
        },
      ],
    });

    if (!stock) {
      return res.status(404).json({ error: "Registro de stock no encontrado" });
    }

    res.status(200).json(stock);
  } catch (error) {
    console.error("Error al obtener registro de stock:", error);
    res.status(500).json({ error: "Error al obtener registro de stock" });
  }
};

// Crear un registro de stock
StockQuantController.createStockQuant = async (req, res) => {
  try {
    const { repuesto_id, location_id, quantity, lote, descripcion } = req.body;

    if (
      !repuesto_id ||
      !location_id ||
      quantity === undefined ||
      quantity === null ||
      !lote
    ) {
      return res.status(400).json({ error: "Faltan datos obligatorios" });
    }

    if (
      !Number.isInteger(Number(quantity)) ||
      Number(quantity) < 0
    ) {
      return res.status(400).json({
        error: "La cantidad debe ser un número entero mayor o igual a cero",
      });
    }

    const repuesto = await Repuesto.findOne({
      where: { id_repuesto: repuesto_id, activo: 0 },
    });

    if (!repuesto) {
      return res.status(404).json({ error: "Repuesto no encontrado o inactivo" });
    }

    const location = await Location.findOne({
      where: { id_location: location_id, activo: 0 },
    });

    if (!location) {
      return res.status(404).json({ error: "Ubicación no encontrada o inactiva" });
    }

    const newStock = await StockQuant.create({
      repuesto_id,
      location_id,
      quantity: Number(quantity),
      lote,
      descripcion,
    });

    res.status(201).json({
      message: "Stock registrado con éxito",
      data: newStock,
    });
  } catch (error) {
    console.error("Error al registrar stock:", error);
    res.status(500).json({ error: "Error al registrar stock" });
  }
};

// Actualizar un registro de stock
StockQuantController.updateStockQuant = async (req, res) => {
  try {
    const { id } = req.params;
    const { repuesto_id, location_id, quantity, lote, descripcion } = req.body;

    const stock = await StockQuant.findOne({
      where: {
        id_quant: id,
        activo: 0,
      },
    });

    if (!stock) {
      return res.status(404).json({ error: "Registro de stock no encontrado" });
    }

    if (quantity !== undefined) {
      if (
        !Number.isInteger(Number(quantity)) ||
        Number(quantity) < 0
      ) {
        return res.status(400).json({
          error: "La cantidad debe ser un número entero mayor o igual a cero",
        });
      }
    }

    if (repuesto_id !== undefined) {
      const repuesto = await Repuesto.findOne({
        where: { id_repuesto: repuesto_id, activo: 0 },
      });

      if (!repuesto) {
        return res.status(404).json({ error: "Repuesto no encontrado o inactivo" });
      }
    }

    if (location_id !== undefined) {
      const location = await Location.findOne({
        where: { id_location: location_id, activo: 0 },
      });

      if (!location) {
        return res.status(404).json({ error: "Ubicación no encontrada o inactiva" });
      }
    }

    await stock.update({
      repuesto_id,
      location_id,
      quantity: quantity !== undefined ? Number(quantity) : undefined,
      lote,
      descripcion,
      fecha_actualizacion: new Date(),
    });

    res.status(200).json({
      message: "Stock actualizado correctamente",
      data: stock,
    });
  } catch (error) {
    console.error("Error al actualizar stock:", error);
    res.status(500).json({ error: "Error al actualizar stock" });
  }
};

// Desactivar un registro de stock
StockQuantController.deleteStockQuant = async (req, res) => {
  try {
    const { id } = req.params;

    const stock = await StockQuant.findOne({
      where: {
        id_quant: id,
        activo: 0,
      },
    });

    if (!stock) {
      return res.status(404).json({ error: "Registro de stock no encontrado" });
    }

    await stock.update({
      activo: 1,
      fecha_actualizacion: new Date(),
    });

    res.status(200).json({
      message: "Registro de stock desactivado correctamente",
    });
  } catch (error) {
    console.error("Error al desactivar stock:", error);
    res.status(500).json({ error: "Error al desactivar stock" });
  }
};

module.exports = StockQuantController;
