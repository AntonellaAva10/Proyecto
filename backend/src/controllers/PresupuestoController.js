const PresupuestoController = {};
const Presupuesto = require("../models/Presupuesto.js");
const PresupuestoService = require("../service/PresupuestoService.js");
const Cliente = require("../models/Cliente.js");
const Maquina = require("../models/Maquina.js");

PresupuestoController.getPresupuestos = async (req, res) => {
  try {
    const presupuestos = await Presupuesto.findAll({
      where: { activo: 0 },
      include: [
        {
          model: Cliente,
          as: "cliente",
          attributes: ["id_cliente", "razon_social"],
        },
        {
          model: Maquina,
          as: "maquina",
          attributes: ["id_maquina", "modelo", "nro_serie"],
        },
      ],
    });
    if (presupuestos) {
      res.status(200).json(presupuestos);
    } else {
      res.status(204).json([]);
    }
  } catch (error) {
    console.error("Error al obtener presupuestos:", error);
    res.sendStatus(409);
  }
};

PresupuestoController.createPresupuesto = async (req, res) => {
  try {
    const { cliente_id, maquina_id, fecha, detalle, costo_total } = req.body;

    if (!cliente_id || !maquina_id || !fecha || !detalle || !costo_total) {
      return res.status(400).json({ error: "Faltan datos obligatorios" });
    }

    const newPresupuesto = await Presupuesto.create({
      cliente_id,
      maquina_id,
      fecha,
      detalle,
      costo_total,
    });

    res.status(200).json({
      message: "Presupuesto creado con éxito",
      data: newPresupuesto,
    });
  } catch (error) {
    console.error("Error al crear presupuesto:", error);
    res.status(404).json({ error: "Error al crear presupuesto" });
  }
};

PresupuestoController.getPresupuestoById = async (req, res) => {
  try {
    const { id } = req.params;
    const presupuesto = await Presupuesto.findOne({
      where: { id_presupuesto: id },
      include: ["cliente"],
      },
      {
      where: { id_presupuesto: id },
      include: ["Maquina"],
      },);

    if (!presupuesto)
      return res.status(404).json({ error: "Presupuesto no encontrado" });
    res.json(presupuesto);
  } catch (error) {
    console.error("Error al obtener presupuesto:", error);
    res.status(404).json({ error: "Error al obtener presupuesto" });
  }
};

PresupuestoController.updatePresupuesto = async (req, res) => {
  try {
    const { id } = req.params;
    const { cliente_id, maquina_id, fecha, estado, detalle, costo_total } = req.body;

    const presupuesto = await Presupuesto.findOne({
      where: { id_presupuesto: id },
    });
    if (!presupuesto)
      return res.status(404).json({ error: "Presupuesto no encontrado" });

    await presupuesto.update({
      cliente_id,
      maquina_id,
      fecha,
      estado,
      detalle,
      costo_total,
      fecha_actualizacion: new Date(),
    });

    res.json({ message: "Presupuesto actualizado" });
  } catch (error) {
    console.error("Error al actualizar presupuesto:", error);
    res.status(404).json({ error: "Error al actualizar presupuesto" });
  }
};

PresupuestoController.deletePresupuesto = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = (await PresupuestoService.deletePresupuesto)
      ? await PresupuestoService.deletePresupuesto(id)
      : await Presupuesto.destroy({ where: { id_presupuesto: id } });

    if (!deleted)
      return res.status(404).json({ error: "Presupuesto no encontrado" });

    res.json({ message: "Presupuesto eliminado correctamente" });
  } catch (error) {
    console.error("Error al eliminar presupuesto:", error);
    res.status(404).json({ error: "Error al eliminar presupuesto" });
  }
};

PresupuestoController.solicitarPresupuesto = async (req, res) => {
  try {
    const { maquina_id, detalle } = req.body;

    // Validar los datos recibidos
    if (!maquina_id || !detalle || !detalle.trim()) {
      return res.status(400).json({
        mensaje: "Debe seleccionar una máquina e ingresar una descripción",
      });
    }

    if (detalle.trim().length > 100) {
      return res.status(400).json({
        mensaje: "La descripción no puede superar los 100 caracteres",
      });
    }

    // Obtener el cliente desde el contexto autenticado
    const cliente_id = req.context.cliente_id;

    if (!cliente_id) {
      return res.status(404).json({
        mensaje: "No se encontró el cliente asociado al usuario",
      });
    }

    // Verificar que la máquina pertenezca al cliente
    const maquina = await Maquina.findOne({
      where: {
        id_maquina: maquina_id,
        cliente_id: cliente_id,
        activo: 0,
      },
    });

    if (!maquina) {
      return res.status(404).json({
        mensaje: "La máquina no existe o no pertenece al cliente",
      });
    }

    // Registrar la solicitud
    const solicitud = await Presupuesto.create({
      cliente_id: cliente_id,
      maquina_id: maquina.id_maquina,
      fecha: new Date(),
      estado: "solicitado",
      detalle: detalle.trim(),
      costo_total: 0,
    });

    return res.status(201).json({
      mensaje: "Solicitud de presupuesto enviada correctamente",
      data: solicitud,
    });

  } catch (error) {
    console.error("Error al solicitar presupuesto:", error);

    return res.status(500).json({
      mensaje: "Error al registrar la solicitud de presupuesto",
    });
  }
};

module.exports = PresupuestoController;
