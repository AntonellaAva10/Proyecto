const Rol = require("../models/Rol");
const Modelo = require("../models/Modelo");
const Permiso = require("../models/Permiso");
const Cliente = require("../models/Cliente");
const Tecnico = require("../models/Tecnico");
const { whereSegunAlcance } = require("../helpers/alcances");

async function cargarContext(req) {
    // Recuperar el contexto desde el middleware de autenticación
    if (!req.context && req.user) {
        req.context = {
            id_usuario: req.user.id_usuario,
            rol_id: req.user.rol_id
        };
    }

    if (!req.context) {
        return null;
    }

    const { id_usuario, rol_id } = req.context;

    // Buscar el rol del usuario
    const rol = await Rol.findByPk(rol_id);

    if (!rol) {
        throw new Error("No se encontró el rol del usuario");
    }

    const nombre = rol.nombre.toLowerCase();

    let cliente_id = null;
    let tecnico_id = null;

    // Obtener el cliente correspondiente
    if (nombre === "cliente") {
        const cliente = await Cliente.findOne({
            where: { usuario_id: id_usuario }
        });

        cliente_id = cliente ? cliente.id_cliente : null;
    }

    // Obtener el técnico correspondiente
    if (nombre === "tecnico") {
        const tecnico = await Tecnico.findOne({
            where: { usuario_id: id_usuario }
        });

        tecnico_id = tecnico ? tecnico.id_tecnico : null;
    }

    // Actualizar contexto del usuario
    req.context = {
        id_usuario,
        rol: nombre,
        rol_id,
        cliente_id,
        tecnico_id
    };

    return req.context;
}


// Middleware para verificar permisos
function tienePermiso(modelo, accion) {
    return async (req, res, next) => {
        try {
            const ctx = await cargarContext(req);

            if (!ctx) {
                return res.status(401).json({
                    error: "Usuario no autenticado"
                });
            }

            // Administrador: acceso completo
            if (ctx.rol === "admin") {
                req.permiso = {
                    ver: true,
                    crear: true,
                    modificar: true,
                    eliminar: true,
                    alcance: "todos"
                };

                return next();
            }

            // Consultar permisos según rol y modelo
            const permiso = await Permiso.findOne({
                where: {
                    rol_id: ctx.rol_id
                },
                include: [
                    {
                        model: Modelo,
                        as: "modelo",
                        where: {
                            nombre: modelo
                        },
                        attributes: []
                    }
                ]
            });

            // Verificar si existe el permiso y si tiene autorización
            if (!permiso || !permiso[accion]) {
                return res.status(403).json({
                    error: "No tiene permiso para realizar esta acción"
                });
            }

            req.permiso = permiso;

            return next();

        } catch (error) {
            console.error("Error al verificar permisos:", error);

            return res.status(500).json({
                error: "Error interno del servidor"
            });
        }
    };
}


// Middleware para aplicar alcance de registros
function aplicarAlcance(modelo) {
    return async (req, res, next) => {
        try {
            if (!req.context) {
                return res.status(401).json({
                    error: "No se encontró el contexto del usuario"
                });
            }

            if (!req.permiso) {
                return res.status(403).json({
                    error: "No se encontraron los permisos del usuario"
                });
            }

            req.filtroAlcance = await whereSegunAlcance(
                modelo,
                req.context,
                req.permiso
            );

            return next();

        } catch (error) {
            console.error("Error al aplicar alcance:", error);

            return res.status(500).json({
                error: "Error interno del servidor"
            });
        }
    };
}

// Middleware exclusivo para clientes
function soloCliente() {
    return async (req, res, next) => {
        try {
            const ctx = await cargarContext(req);

            if (!ctx) {
                return res.status(401).json({
                    error: "Usuario no autenticado"
                });
            }

            if (ctx.rol !== "cliente") {
                return res.status(403).json({
                    error: "Esta acción solamente está disponible para clientes"
                });
            }

            return next();

        } catch (error) {
            console.error("Error al verificar el rol del cliente:", error);

            return res.status(500).json({
                error: "Error interno del servidor"
            });
        }
    };
}

module.exports = {
    tienePermiso,
    aplicarAlcance,
    soloCliente
};
