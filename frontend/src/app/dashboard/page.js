"use client";

import { useAuth } from "@/app/context/authcontext";
import Link from "next/link";

export default function Dashboard() {
const { usuario } = useAuth();

const accesos = [
{
    titulo: "Clientes",
    descripcion: "Consultar y gestionar clientes.",
    ruta: "/clientes",
    roles: ["admin"],
    icono: "👥",
},
{
    titulo: "Máquinas",
    descripcion: "Consultar las máquinas registradas.",
    ruta: "/maquinas",
    roles: ["admin", "tecnico", "cliente"],
    icono: "⚙️",
},
{
    titulo: "Informes",
    descripcion: "Consultar informes de servicio.",
    ruta: "/informes",
    roles: ["admin", "tecnico", "cliente"],
    icono: "📋",
},
{
    titulo: "Servicios",
    descripcion: "Gestionar servicios y mantenimientos.",
    ruta: "/servicios",
    roles: ["admin", "tecnico"],
    icono: "🔧",
},
];

const accesosUsuario = accesos.filter((acceso) =>
acceso.roles.includes(usuario?.rol)
);

return (
<main className="p-6 md:p-10">
    <div className="mb-8">
    <h1 className="text-3xl font-bold">
        ¡Bienvenido/a, {usuario?.nombre || "Usuario"}!
    </h1>

    <p className="mt-2 text-gray-500">
        Panel principal del sistema de gestión de máquinas industriales.
    </p>
    </div>

    <div className="mb-8 rounded-xl bg-blue-50 p-5 border border-blue-100">
    <h2 className="text-lg font-semibold text-blue-900">
        Panel de control
    </h2>

    <p className="mt-1 text-blue-800">
        Desde aquí podés acceder a las diferentes funcionalidades
        disponibles según tu rol de usuario.
    </p>
    </div>

    <h2 className="mb-4 text-xl font-semibold">
    Accesos rápidos
    </h2>

    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
    {accesosUsuario.map((acceso) => (
        <Link
        key={acceso.ruta}
        href={acceso.ruta}
        className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
        >
        <div className="mb-3 text-3xl">{acceso.icono}</div>

        <h3 className="text-lg font-semibold text-gray-800">
            {acceso.titulo}
        </h3>

        <p className="mt-2 text-sm text-gray-500">
            {acceso.descripcion}
        </p>

        <span className="mt-4 inline-block text-sm font-medium text-blue-600">
            Ir a la sección →
        </span>
        </Link>
    ))}
    </div>
</main>
);
}