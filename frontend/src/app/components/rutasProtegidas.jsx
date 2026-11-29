"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/app/context/authcontext";

export default function RutaProtegida({
    children,
    permiso,
    rol,
}) {
    const {
        token,
        usuario,
        can,
        cargando,
    } = useAuth();

    const router = useRouter();

    const rolUsuario = (
        usuario?.rol || ""
    ).toString().trim().toLowerCase();

    const esAdmin = rolUsuario === "admin";

    // Verificar autorización
    const autorizado =
        esAdmin ||
        (
            (!rol || rolUsuario === rol.toLowerCase()) &&
            (!permiso || can(permiso.modelo, permiso.accion))
        );

    useEffect(() => {
        if (cargando) return;

        // Si no inició sesión
        if (!token) {
            router.replace("/auth/login");
            return;
        }

        // Si no tiene autorización
        if (!autorizado) {
            router.replace("/unauthorized");
        }
    }, [token, cargando, autorizado, router]);

    // Mientras recupera la sesión
    if (cargando) {
        return <p className="p-6">Verificando permisos...</p>;
    }

    // Si no inició sesión
    if (!token) {
        return null;
    }

    // Si no está autorizado
    if (!autorizado) {
        return null;
    }

    return children;
}