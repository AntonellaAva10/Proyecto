
const { Op } = require("sequelize");
const Servicio = require("../models/Servicio");
const Maquina = require("../models/Maquina");

const VIGENTE = 0;

const Reglas_Propias = {
    maquinas: {
        cliente: (ctx) => ({
            cliente_id: ctx.cliente_id ?? null,
            activo: VIGENTE
        }),

        tecnico: async (ctx) => {
            if (!ctx.tecnico_id) {
                return {
                    id_maquina: { [Op.in]: [] },
                    activo: VIGENTE
                };
            }

            const servicios = await Servicio.findAll({
                where: {
                    tecnico_asignado: ctx.tecnico_id,
                    activo: VIGENTE
                },
                attributes: ["maquina_id"],
                group: ["maquina_id"],
                raw: true,
            });

            return {
                id_maquina: {
                    [Op.in]: servicios.map((s) => s.maquina_id)
                },
                activo: VIGENTE,
            };
        },
    },

    servicios: {
        tecnico: (ctx) => ({
            tecnico_asignado: ctx.tecnico_id ?? null,
            activo: VIGENTE
        }),
    },

    informes: {
        cliente: async (ctx) => {
            if (!ctx.cliente_id) {
                return {
                    servicio_id: { [Op.in]: [] },
                    activo: VIGENTE
                };
            }

            const maquinas = await Maquina.findAll({
                where: {
                    cliente_id: ctx.cliente_id,
                    activo: VIGENTE
                },
                attributes: ["id_maquina"],
                raw: true,
            });

            const idsMaquinas = maquinas.map((m) => m.id_maquina);

            if (idsMaquinas.length === 0) {
                return {
                    servicio_id: { [Op.in]: [] },
                    activo: VIGENTE
                };
            }

            const servicios = await Servicio.findAll({
                where: {
                    maquina_id: { [Op.in]: idsMaquinas },
                    activo: VIGENTE,
                },
                attributes: ["id_servicio"],
                raw: true,
            });

            return {
                servicio_id: {
                    [Op.in]: servicios.map((s) => s.id_servicio)
                },
                activo: VIGENTE,
            };
        },

        tecnico: async (ctx) => {
            if (!ctx.tecnico_id) {
                return {
                    servicio_id: { [Op.in]: [] },
                    activo: VIGENTE
                };
            }

            const servicios = await Servicio.findAll({
                where: {
                    tecnico_asignado: ctx.tecnico_id,
                    activo: VIGENTE
                },
                attributes: ["id_servicio"],
                raw: true,
            });

            return {
                activo: VIGENTE,
                [Op.or]: [
                    {
                        servicio_id: {
                            [Op.in]: servicios.map((s) => s.id_servicio)
                        }
                    },
                    {
                        tecnico_id: ctx.tecnico_id
                    }
                ],
            };
        },
    },
};

async function whereSegunAlcance(modelo, context, permiso) {
    if (!context || !context.rol) {
        throw new Error("No se recibió un contexto válido del usuario");
    }

    if (permiso.alcance === "todos") {
        return { activo: VIGENTE };
    }

    const reglas = Reglas_Propias[modelo]?.[context.rol];

    if (!reglas) {
        throw new Error(
            `No hay reglas definidas para el modelo ${modelo} y rol ${context.rol}`
        );
    }

    return reglas(context);
}

module.exports = { whereSegunAlcance };
