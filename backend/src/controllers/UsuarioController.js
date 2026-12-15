const UsuarioController = {};

const Usuario = require("../models/Usuario.js");
const Cliente = require("../models/Cliente.js");
const Permiso = require("../models/Permiso.js");
const Modelo = require("../models/Modelo.js");
const Rol = require("../models/Rol.js");

const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const { Op } = require("sequelize");
const { con_sequelize } = require("../database/db");
const { enviarVerificacionEmail } = require("../helpers/mail.js");


UsuarioController.register = async (req, res) => {
  try {
    const { nombre, email } = req.body;

    if (!nombre || !email) {
      return res.status(400).json({
        mensaje: "nombre y email son obligatorios",
      });
    }

    if (!process.env.APP_JWT_SECRET_VERIFICATION || !process.env.FRONTEND_URL) {
      return res.status(500).json({
        mensaje: "Falta configurar el secreto de verificación o la URL del frontend",
      });
    }

    const rolCliente = await Rol.findOne({
      where: { nombre: "cliente" },
    });

    if (!rolCliente) {
      return res.status(404).json({
        mensaje: "No se encontró el rol Cliente",
      });
    }

    const user = await Usuario.create({
      nombre: nombre.trim(),
      email: email.trim().toLowerCase(),
      password: null,
      rol_id: rolCliente.id_rol,
      first_entry: 0,
    });

    const token = jwt.sign(
      {
        id_usuario: user.id_usuario,
        purpose: "completar-registro",
      },
      process.env.APP_JWT_SECRET_VERIFICATION,
      { expiresIn: "24h" }
    );

    const enlace =
      `${process.env.FRONTEND_URL}/auth/completar-registro?token=${encodeURIComponent(token)}`;

    console.log("ENLACE DE VERIFICACIÓN:", enlace);

    await enviarVerificacionEmail(user, enlace);

    const { password: omitida, ...datos } = user.toJSON();

    return res.status(201).json({
      mensaje: "Usuario registrado y correo enviado correctamente",
      usuario: datos,
    });

  } catch (error) {
    console.log("Error al registrar usuario:", error);

    if (error.name === "SequelizeUniqueConstraintError") {
      return res.status(409).json({
        mensaje: "El usuario ya existe",
      });
    }

    return res.status(500).json({
      mensaje: "Error al registrar usuario o enviar correo",
      error: error.message,
    });
  }
};


// COMPLETAR REGISTRO DE CLIENTE
UsuarioController.completarRegistro = async (req, res) => {
  const transaction = await con_sequelize.transaction();

  try {
    const { token } = req.params;
    const {
      password,
      razon_social,
      direccion,
      contacto,
      cuit,
      situacion_fiscal,
    } = req.body;

    if (
      !password ||
      !razon_social ||
      !direccion ||
      !contacto ||
      !cuit ||
      !situacion_fiscal
    ) {
      await transaction.rollback();

      return res.status(400).json({
        mensaje: "Todos los campos son obligatorios",
      });
    }

    if (password.trim().length < 8) {
      await transaction.rollback();

      return res.status(400).json({
        mensaje: "La contraseña debe tener al menos 8 caracteres",
      });
    }

    if (!/^\d{11}$/.test(cuit)) {
      await transaction.rollback();

      return res.status(400).json({
        mensaje: "El CUIT debe contener exactamente 11 números",
      });
    }

    let decoded;

    try {
      decoded = jwt.verify(
        token,
        process.env.APP_JWT_SECRET_VERIFICATION
      );
    } catch (error) {
      await transaction.rollback();

      return res.status(401).json({
        mensaje: "El enlace de verificación es inválido o ha vencido",
      });
    }

    if (decoded.purpose !== "completar-registro") {
      await transaction.rollback();

      return res.status(401).json({
        mensaje: "Token no válido para completar el registro",
      });
    }

    const usuario = await Usuario.findByPk(decoded.id_usuario, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!usuario) {
      await transaction.rollback();

      return res.status(404).json({
        mensaje: "Usuario no encontrado",
      });
    }

    if (usuario.first_entry === 1) {
      await transaction.rollback();

      return res.status(409).json({
        mensaje: "Este registro ya fue completado",
      });
    }

    const clienteExistente = await Cliente.findOne({
      where: { usuario_id: usuario.id_usuario },
      transaction,
    });

    if (clienteExistente) {
      await transaction.rollback();

      return res.status(409).json({
        mensaje: "El usuario ya tiene un cliente asociado",
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    await Cliente.create(
      {
        usuario_id: usuario.id_usuario,
        razon_social: razon_social.trim(),
        direccion: direccion.trim(),
        contacto: contacto.trim(),
        cuit,
        situacion_fiscal: situacion_fiscal.trim(),
      },
      { transaction }
    );

    usuario.password = passwordHash;
    usuario.first_entry = 1;

    await usuario.save({ transaction });

    await transaction.commit();

    return res.status(200).json({
      mensaje: "Registro de cliente completado correctamente",
    });

  } catch (error) {
    if (!transaction.finished) {
      await transaction.rollback();
    }

    console.error("Error al completar registro:", error);

    if (error.name === "SequelizeUniqueConstraintError") {
      return res.status(409).json({
        mensaje: "Ya existe un cliente asociado o el CUIT está registrado",
      });
    }

    return res.status(500).json({
      mensaje: "Error al completar el registro",
      error: error.message,
    });
  }
};


// LOGIN
UsuarioController.login = async (req, res) => {
  try {
    const { email, usuario, nombre, password } = req.body;
    const identificador = email || usuario || nombre;

    if (!identificador || !password) {
      return res.status(400).json({
        mensaje: "El email o nombre de usuario y la contraseña son obligatorios",
      });
    }

    const user = await Usuario.findOne({
      where: {
        activo: 0,
        [Op.or]: [
          { email: identificador },
          { nombre: identificador },
        ],
      },
    });

    if (!user) {
      return res.status(401).json({
        mensaje: "Usuario no encontrado",
      });
    }

    if (user.first_entry !== 1 || !user.password) {
      return res.status(403).json({
        mensaje: "Debés completar el registro desde el enlace enviado a tu correo",
      });
    }

    let passwordValida = false;

    // Detectar si la contraseña ya está cifrada con bcrypt.
    const esBcrypt = /^\$2[aby]\$\d{2}\$/.test(user.password);

    if (esBcrypt) {
      passwordValida = await bcrypt.compare(password, user.password);
    } else {
      // Compatibilidad temporal con contraseñas antiguas en texto plano.
      passwordValida = password === user.password;

      // Si coincide, actualizarla automáticamente a bcrypt.
      if (passwordValida) {
        user.password = await bcrypt.hash(password, 10);
        await user.save();
      }
    }

    if (!passwordValida) {
      return res.status(401).json({
        mensaje: "Contraseña incorrecta",
      });
    }

    const rol = await Rol.findByPk(user.rol_id);
    const permisos = await armarPermiso(user.rol_id);

    const payload = {
      id_usuario: user.id_usuario,
      nombre: user.nombre,
      email: user.email,
      rol_id: user.rol_id,
    };

    const token = jwt.sign(
      payload,
      process.env.APP_JWT_SECRET_USER,
      { expiresIn: "8h" }
    );

    return res.status(200).json({
      ...payload,
      rol: rol.nombre.toLowerCase(),
      permisos,
      token,
    });

  } catch (error) {
    console.log("Error en login:", error);

    return res.status(500).json({
      mensaje: "Error interno del servidor",
    });
  }
};


// LISTAR USUARIOS
UsuarioController.getUsuarios = async (req, res) => {
  try {
    const usuarios = await Usuario.findAll({
      where: { activo: 0 },
      attributes: { exclude: ["password"] },
    });

    return res.status(200).json(usuarios);

  } catch (error) {
    console.log("Error al obtener usuarios:", error);
    return res.sendStatus(409);
  }
};


// OBTENER USUARIO POR ID
UsuarioController.getUsuarioById = async (req, res) => {
  try {
    const { id } = req.params;

    const usuario = await Usuario.findByPk(id, {
      attributes: { exclude: ["password"] },
    });

    if (!usuario) {
      return res.status(404).json({
        mensaje: "Usuario no encontrado",
      });
    }

    return res.status(200).json(usuario);

  } catch (error) {
    console.log("Error al obtener usuario:", error);
    return res.sendStatus(409);
  }
};


// ACTUALIZAR CONTRASEÑA
UsuarioController.updatePassword = async (req, res) => {
  try {
    const { id } = req.params;
    const { password, oldPassword } = req.body;

    const usuario = await Usuario.findByPk(id);

    if (!usuario) {
      return res.status(404).json({
        mensaje: "Usuario no encontrado",
      });
    }

    if (!password || password.trim().length < 8) {
      return res.status(400).json({
        mensaje: "La contraseña debe tener al menos 8 caracteres",
      });
    }

    if (oldPassword) {
      const esBcrypt = usuario.password &&
        /^\$2[aby]\$\d{2}\$/.test(usuario.password);

      const passwordActualValida = esBcrypt
        ? await bcrypt.compare(oldPassword, usuario.password)
        : oldPassword === usuario.password;

      if (!passwordActualValida) {
        return res.status(401).json({
          mensaje: "Contraseña actual incorrecta",
        });
      }
    }

    usuario.password = await bcrypt.hash(password, 10);

    await usuario.save();

    return res.status(200).json({
      mensaje: "Contraseña actualizada correctamente",
    });

  } catch (error) {
    console.log("Error al actualizar contraseña:", error);
    return res.sendStatus(409);
  }
};


// ACTUALIZAR USUARIO
UsuarioController.updateUsuario = async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, email, password, rol_id, activo, first_entry } = req.body;

    const usuario = await Usuario.findByPk(id);

    if (!usuario) {
      return res.status(404).json({
        mensaje: "Usuario no encontrado",
      });
    }

    usuario.nombre = nombre ?? usuario.nombre;
    usuario.email = email ?? usuario.email;
    usuario.rol_id = rol_id ?? usuario.rol_id;
    usuario.activo = activo ?? usuario.activo;
    usuario.first_entry = first_entry ?? usuario.first_entry;

    if (password && password.trim() !== "") {
      usuario.password = await bcrypt.hash(password, 10);
    }

    await usuario.save();

    const { password: omitida, ...datos } = usuario.toJSON();

    return res.status(200).json({
      mensaje: "Usuario actualizado correctamente",
      usuario: datos,
    });

  } catch (error) {
    console.log("Error al actualizar usuario:", error);
    return res.sendStatus(409);
  }
};


// AUXILIAR PARA ARMAR PERMISOS
async function armarPermiso(rol_id) {
  const permisos = await Permiso.findAll({
    where: { rol_id },
    include: [
      {
        model: Modelo,
        as: "modelo",
        attributes: ["nombre"],
      },
    ],
  });

  const permisosPorModelo = {};

  permisos.forEach((permiso) => {
    permisosPorModelo[permiso.modelo.nombre] = {
      ver: permiso.ver,
      crear: permiso.crear,
      modificar: permiso.modificar,
      eliminar: permiso.eliminar,
    };
  });

  return permisosPorModelo;
}


// PERMISOS DE RUTAS SEGÚN EL ROL
UsuarioController.obtenerPermisos = async (req, res) => {
  try {
    const { rol_id } = req.user;
    const permisos = await armarPermiso(rol_id);

    return res.status(200).json(permisos);

  } catch (error) {
    console.log("Error al obtener permisos:", error);
    return res.sendStatus(409);
  }
};


module.exports = UsuarioController;

