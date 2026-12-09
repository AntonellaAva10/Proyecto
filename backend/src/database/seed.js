
const { con_sequelize } = require("./db");
const Rol = require("../models/Rol");
const Modelo = require("../models/Modelo");
const Permiso = require("../models/Permiso");

// Admin va primero para que quede con id 1
// (Usuario.rol_id tiene default 1)
const ROLES = [
    { nombre: "admin", descripcion: "Acceso total al sistema" },
    { nombre: "tecnico", descripcion: "Gestiona servicios e informes asignados" },
    { nombre: "cliente", descripcion: "Consulta sus máquinas e informes" },
];

// Los nombres deben coincidir con tienePermiso("modelo", "accion")
// y con los permisos utilizados en el frontend.
const MODELOS = [
    { nombre: "usuarios", descripcion: "Usuarios del sistema" },
    { nombre: "clientes", descripcion: "Clientes (empresas)" },
    { nombre: "tecnicos", descripcion: "Técnicos" },
    { nombre: "maquinas", descripcion: "Máquinas industriales" },
    { nombre: "servicios", descripcion: "Servicios técnicos" },
    { nombre: "informes", descripcion: "Informes de servicios" },
    { nombre: "facturas", descripcion: "Facturas" },
    { nombre: "presupuestos", descripcion: "Presupuestos" },
    { nombre: "ventas", descripcion: "Venta de repuestos" },

    // Nuevos modelos
    { nombre: "repuestos", descripcion: "Catálogo de repuestos" },
    { nombre: "itemrepuestos", descripcion: "Repuestos incluidos en presupuestos" },
    { nombre: "stocklocations", descripcion: "Ubicaciones de almacenamiento" },
    { nombre: "stockquants", descripcion: "Existencias de repuestos por ubicación y lote" },
];

const ACCIONES = ["ver", "crear", "modificar", "eliminar"];

const MATRIZ = {
    admin: "todo",

    tecnico: {
        maquinas: { acciones: ["ver"], alcance: "propios" },
        servicios: { acciones: ["ver", "crear", "modificar"], alcance: "propios" },
        informes: { acciones: ["ver", "crear", "modificar"], alcance: "propios" },

        // Nuevos permisos
        repuestos: { acciones: ["ver"], alcance: "todos" },
        itemrepuestos: {
            acciones: ["ver", "crear", "modificar"],
            alcance: "todos",
        },
        stocklocations: { acciones: ["ver"], alcance: "todos" },
        stockquants: { acciones: ["ver"], alcance: "todos" },
    },

    cliente: {
        maquinas: { acciones: ["ver"], alcance: "propios" },
        informes: { acciones: ["ver"], alcance: "propios" },

        // Puede consultar los repuestos de sus propios presupuestos
        itemrepuestos: { acciones: ["ver"], alcance: "propios" },
    },
};

async function seed() {
    for (const r of ROLES) {
        await Rol.findOrCreate({
            where: { nombre: r.nombre },
            defaults: r,
        });
    }

    for (const m of MODELOS) {
        await Modelo.findOrCreate({
            where: { nombre: m.nombre },
            defaults: m,
        });
    }

    const roles = await Rol.findAll();
    const modelos = await Modelo.findAll();

    for (const rol of roles) {
        const config = MATRIZ[rol.nombre];
        if (!config) continue;

        for (const modelo of modelos) {
            let valores;

            if (config === "todo") {
                valores = {
                    ver: true,
                    crear: true,
                    modificar: true,
                    eliminar: true,
                    alcance: "todos",
                };
            } else {
                const regla = config[modelo.nombre];
                const permitidas = regla?.acciones ?? [];

                valores = Object.fromEntries(
                    ACCIONES.map((a) => [a, permitidas.includes(a)])
                );

                valores.alcance = regla?.alcance ?? "todos";
            }

            const [permiso, creado] = await Permiso.findOrCreate({
                where: {
                    rol_id: rol.id_rol,
                    modelo_id: modelo.id_modelo,
                },
                defaults: valores,
            });

            if (!creado) {
                await permiso.update(valores);
            }
        }
    }

    console.log("Seed de roles, modelos y permisos completado");
}

seed()
    .catch((error) => console.error("Error en el seed:", error))
    .finally(() => con_sequelize.close());
