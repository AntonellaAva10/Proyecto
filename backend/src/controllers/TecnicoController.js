
const TecnicoController = {};

const Tecnico = require("../models/Tecnico.js");
const Usuario = require("../models/Usuario.js");
const Rol = require("../models/Rol.js");
const { Op } = require("sequelize");

// Obtener usuarios con rol técnico que todavía no tienen un técnico asociado

TecnicoController.getUsuariosDisponibles = async (req, res) => {
  try {
    const rolTecnico = await Rol.findOne({
      where: { nombre: "tecnico" },
    });

    if (!rolTecnico) {
      return res.status(404).json({
        error: "No se encontró el rol tecnico",
      });
    }

    const tecnicos = await Tecnico.findAll({
      attributes: ["usuario_id"],
    });

    const idsAsociados = tecnicos.map(
      (tecnico) => tecnico.usuario_id
    );

    const usuarios = await Usuario.findAll({
      where: {
        rol_id: rolTecnico.id_rol,
        id_usuario: {
          [Op.notIn]: idsAsociados.length ? idsAsociados : [0],
        },
      },
      attributes: ["id_usuario", "nombre", "email"],
    });

    return res.status(200).json(usuarios);

  } catch (error) {
    console.error("Error al obtener usuarios disponibles:", error);

    return res.status(500).json({
      error: "Error al obtener usuarios disponibles",
      detalle: error.message,
    });
  }
};

// Obtener todos los técnicos activos
TecnicoController.getTecnicos = async (req, res) => {
  try {
    const tecnicos = await Tecnico.findAll({
      where: { activo: 0 },
      include: [
        {
          model: Usuario,
          as: "usuario",
          attributes: ["id_usuario", "nombre", "email"],
        },
      ],
    });

    return res.status(200).json(tecnicos);

  } catch (error) {
    console.error("Error al obtener técnicos:", error);

    return res.status(500).json({
      error: "Error al obtener técnicos",
    });
  }
};


TecnicoController.createTecnico = async (req, res) => {
  try {
    const { usuario_id, apellido, direccion, telefono } = req.body;

    if (!usuario_id || !apellido || !direccion || !telefono) {
      return res.status(400).json({
        error: "Todos los campos son obligatorios",
      });
    }

    // Buscar el rol técnico
    const rol = await Rol.findOne({
      where: { nombre: "tecnico" },
    });

    if (!rol) {
      return res.status(404).json({
        error: "No se encontró el rol técnico",
      });
    }

    // Buscar el usuario seleccionado
    const usuario = await Usuario.findOne({
      where: {
        id_usuario: usuario_id,
        rol_id: rol.id_rol,
      },
    });

    if (!usuario) {
      return res.status(404).json({
        error: "No se encontró el usuario técnico seleccionado",
      });
    }

    // Comprobar si ya tiene un técnico asociado
    const tecnicoExistente = await Tecnico.findOne({
      where: { usuario_id: usuario.id_usuario },
    });

    if (tecnicoExistente) {
      return res.status(400).json({
        error: "Este usuario ya tiene un registro de técnico",
      });
    }

    // Crear técnico
    const nuevoTecnico = await Tecnico.create({
      usuario_id: usuario.id_usuario,
      nombre: usuario.nombre,
      apellido,
      direccion,
      mail: usuario.email,
      telefono,
    });
    
    return res.status(201).json({
      mensaje: "Técnico creado correctamente",
      tecnico: nuevoTecnico,
    });

  } catch (error) {
    console.error("Error al crear técnico:", error);

    return res.status(500).json({
      error: "Error al crear técnico",
      detalle: error.message,
    });
  }
};


// Obtener un técnico por ID
TecnicoController.getTecnicoById = async (req, res) => {
  try {
    const { id } = req.params;

    const tecnico = await Tecnico.findOne({
      where: { id_tecnico: id },
      include: [
        {
          model: Usuario,
          as: "usuario",
          attributes: ["id_usuario", "nombre", "email"],
        },
      ],
    });

    if (!tecnico) {
      return res.status(404).json({
        error: "Técnico no encontrado",
      });
    }

    return res.status(200).json(tecnico);

  } catch (error) {
    console.error("Error al obtener técnico:", error);

    return res.status(500).json({
      error: "Error al obtener técnico",
    });
  }
};


// Actualizar técnico
TecnicoController.updateTecnico = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      apellido,
      direccion,
      telefono,
    } = req.body;

    const tecnico = await Tecnico.findOne({
      where: { id_tecnico: id },
    });

    if (!tecnico) {
      return res.status(404).json({
        error: "Técnico no encontrado",
      });
    }

    await tecnico.update({
      apellido,
      direccion,
      telefono,
    });

    return res.status(200).json({
      message: "Técnico actualizado correctamente",
    });

  } catch (error) {
    console.error("Error al actualizar técnico:", error);

    return res.status(500).json({
      error: "Error al actualizar técnico",
    });
  }
};


// Eliminar técnico (baja lógica)
TecnicoController.deleteTecnico = async (req, res) => {
  try {
    const { id } = req.params;

    const tecnico = await Tecnico.findOne({
      where: {
        id_tecnico: id,
        activo: 0,
      },
    });

    if (!tecnico) {
      return res.status(404).json({
        error: "Técnico no encontrado",
      });
    }

    await tecnico.update({
      activo: 1,
    });

    return res.status(200).json({
      message: "Técnico eliminado correctamente",
    });

  } catch (error) {
    console.error("Error al eliminar técnico:", error);

    return res.status(500).json({
      error: "Error al eliminar técnico",
    });
  }
};


module.exports = TecnicoController;
