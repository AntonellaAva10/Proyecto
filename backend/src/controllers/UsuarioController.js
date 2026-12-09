const UsuarioController = {};
const Usuario = require("../models/Usuario.js");
const Permiso = require("../models/Permiso.js");
const Modelo = require("../models/Modelo.js");
const Rol = require("../models/Rol.js");
const jwt = require("jsonwebtoken");
const { Op } = require("sequelize");


UsuarioController.register = async (req, res) => {
  try {
    const { nombre, email, password, rol_id } = req.body;

    if (!nombre || !email || !password || !rol_id) {
      return res.status(400).json({
        mensaje: "nombre, email, password y rol_id son obligatorios",
      });
    }

    // Verificar que el rol exista
    const rol = await Rol.findByPk(rol_id);

    if (!rol) {
      return res.status(400).json({
        mensaje: "El rol seleccionado no existe",
      });
    }

    // Crear usuario con el rol recibido
    const user = await Usuario.create({
      nombre,
      email,
      password,
      rol_id: rol.id_rol,
    });

    const { password: _omitida, ...datos } = user.toJSON();

    return res.status(200).json({
      mensaje: "Usuario registrado correctamente",
      usuario: datos,
    });

  } catch (error) {
    console.log("error:", error);

    if (error.name === "SequelizeUniqueConstraintError") {
      return res.status(409).json({
        mensaje: "El usuario ya existe",
      });
    }

    return res.status(500).json({
      mensaje: "Error interno del servidor",
    });
  }
};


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
        [Op.or]: [{ email: identificador }, { nombre: identificador }],
      },
    });
    if (!user) {
      return res.status(401).json({ mensaje: "Usuario no encontrado" });
    }
    if (password !== user.password) {
      return res.status(401).json({ mensaje: "Contraseña incorrecta" });
    }

    const rol = await Rol.findByPk(user.rol_id);
    const permisos = await armarPermiso(user.rol_id);

    const payload = {
      id_usuario: user.id_usuario,
      nombre: user.nombre,
      email: user.email,
      rol_id: user.rol_id,
    };
    const token = jwt.sign(payload, process.env.APP_JWT_SECRET_USER, {
      expiresIn: "8h",
    });

    res.status(200).json({
      ...payload,
      rol: rol.nombre.toLowerCase(),
      permisos,
      token,
    });
  } catch (error) {
    console.log(error);
    res.status(409).json({ mensaje: "Error interno del servidor" });
  }
};

UsuarioController.getUsuarios = async (req, res) => {
  try{
    const usuarios = await Usuario.findAll({ where: { activo : 0 }});
    if (usuarios){
      res.status(200).json(usuarios)
    } else{
      res.status(204)
    }
  }catch(error){
    console.log("error: " + error)
    res.sendStatus(409)
  }
}

UsuarioController.getUsuarioById = async (req, res) => {
  try {
    const { id } = req.params;
    const usuario = await Usuario.findByPk(id);
    if (usuario) {
      res.status(200).json(usuario);
    } else {
      res.status(404).json({ mensaje: "Usuario no encontrado" });
    }
  } catch (error) {
    console.log("error: " + error);
    res.sendStatus(409);
  }
};

UsuarioController.updatePassword = async (req, res) => {
  try {
    const { id } = req.params;
    const { password, oldPassword } = req.body;
    const usuario = await Usuario.findByPk(id);
    if (!usuario) {
      return res.status(404).json({ mensaje: "Usuario no encontrado" });
    }
    if(oldPassword && oldPassword !== usuario.password) {
      return res.status(401).json({ mensaje: "Contraseña actual incorrecta" });
    }
    usuario.password = password;
    usuario.first_entry = 1; // Actualiza el campo first_entry a 1
    await usuario.save();
    res.status(200).json({ mensaje: "Contraseña actualizada correctamente" });
  } catch (error) {
    console.log("error: " + error);
    res.sendStatus(409);
  }
};

UsuarioController.updateUsuario = async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, email, password, rol_id, activo, first_entry } = req.body;

    const usuario = await Usuario.findByPk(id);

    if (!usuario) {
      return res.status(404).json({ mensaje: "Usuario no encontrado" });
    }

    usuario.nombre = nombre ?? usuario.nombre;
    usuario.email = email ?? usuario.email;
    usuario.rol_id = rol_id ?? usuario.rol_id;
    usuario.activo = activo ?? usuario.activo;
    usuario.first_entry = first_entry ?? usuario.first_entry;

    if (password && password.trim() !== "") {
      usuario.password = password;
    }

    await usuario.save();

    res.status(200).json({
      mensaje: "Usuario actualizado correctamente",
      usuario,
    });

  } catch (error) {
    console.log("error: " + error);
    res.sendStatus(409);
  }
};

// auxiliar para armar el permiso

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

// Permisos de rutas según el rol del usuario
UsuarioController.obtenerPermisos = async (req, res) => {
  try {
    console.log("req.user:", req.user);
    const { rol_id } = req.user; // Obtener el rol del usuario desde el token
    const permisos = await armarPermiso(rol_id);
    res.status(200).json(permisos);
  } catch (error) {
    console.log("error: " + error);
    res.sendStatus(409);
  }
};

module.exports = UsuarioController;
