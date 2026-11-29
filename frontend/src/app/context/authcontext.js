"use client";

import {
    createContext,
    useContext,
    useState,
    useEffect,
    useCallback,
} from "react";

import { useRouter } from "next/navigation";

export const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {

    const [token, setToken] = useState(null);
    const [usuario, setUsuario] = useState(null);
    const [mounted, setMounted] = useState(false);

    const router = useRouter();

    // Recuperar sesión
    useEffect(() => {

        const savedToken = localStorage.getItem("token");
        const savedUser = localStorage.getItem("usuario");

        if (savedToken) {
            setToken(savedToken);
        }

        if (savedUser) {
            try {
                setUsuario(JSON.parse(savedUser));
            } catch (error) {
                console.error("Error al recuperar usuario:", error);
                localStorage.removeItem("usuario");
            }
        }

        setMounted(true);

    }, []);

    // Cerrar sesión
    const logoutUser = useCallback(() => {

        localStorage.removeItem("token");
        localStorage.removeItem("usuario");

        setToken(null);
        setUsuario(null);

        router.push("/auth/login");

    }, [router]);

    // Iniciar sesión
    const loginUser = useCallback((tokenValue, usuarioValue) => {

        if (!tokenValue || !usuarioValue) {
            console.warn("Falta token o usuario");
            return;
        }

        localStorage.setItem("token", tokenValue);

        localStorage.setItem(
            "usuario",
            JSON.stringify(usuarioValue)
        );

        setToken(tokenValue);
        setUsuario(usuarioValue);

    }, []);

    // Obtener rol
    const rolUsuario = (
        usuario?.rol || ""
    ).toString().trim().toLowerCase();

    // Verificar permisos
    const can = useCallback((modelo, accion) => {

        const rol = (
            usuario?.rol || ""
        ).toString().trim().toLowerCase();

        // Administrador: acceso total
        if (rol === "admin") {
            return true;
        }

        // Cliente: solamente consulta
        if (rol === "cliente") {

            const permisosCliente = {
                maquinas: ["listar", "ver"],
                informes: ["listar", "ver"],
            };

            return permisosCliente[modelo]?.includes(accion) ?? false;
        }

        // Técnico: consulta y modificación
        if (rol === "tecnico") {

            const permisosTecnico = {
                maquinas: ["listar", "ver", "editar"],
                informes: ["listar", "ver", "editar"],
                servicios: ["listar", "ver", "editar"],
            };

            return permisosTecnico[modelo]?.includes(accion) ?? false;
        }

        return false;

    }, [usuario]);

    if (!mounted) {
        return null;
    }

    return (
        <AuthContext.Provider
            value={{
                token,
                usuario,
                rolUsuario,
                loginUser,
                logoutUser,
                can,
                cargando: !mounted,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};