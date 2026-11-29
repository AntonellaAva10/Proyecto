
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { getUsuarios, updateUsuarios } from "@/lib/Usuario";
import { useAuth } from "@/app/context/authcontext";
import RutaProtegida from "@/app/components/rutasProtegidas";

function EditarUsuarioContenido() {
    const { id } = useParams();
    const router = useRouter();
    const { token } = useAuth();

    const [formData, setFormData] = useState({
        nombre: "",
        email: "",
        rol_id: "1",
        password: "",
    });

    const [cargando, setCargando] = useState(true);
    const [guardando, setGuardando] = useState(false);
    const [error, setError] = useState("");
    const [mensaje, setMensaje] = useState("");

    useEffect(() => {
        const cargarUsuario = async () => {
        try {
            if (!token || !id) return;

            const respuesta = await getUsuarios(token);

            const usuarios = Array.isArray(respuesta)
            ? respuesta
            : respuesta.usuarios || respuesta.data || [];

            const usuarioEncontrado = usuarios.find(
            (usuario) => String(usuario.id_usuario) === String(id)
            );

            if (!usuarioEncontrado) {
            setError("No se encontró el usuario.");
            return;
            }

            setFormData({
            nombre: usuarioEncontrado.nombre || "",
            email: usuarioEncontrado.email || "",
            rol_id: String(usuarioEncontrado.rol_id ?? 1),
            password: "",
            });
        } catch (error) {
            console.error("Error al cargar usuario:", error);
            setError("No se pudo cargar la información del usuario.");
        } finally {
            setCargando(false);
        }
        };

        cargarUsuario();
    }, [token, id]);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData({
        ...formData,
        [name]: value,
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setMensaje("");

        try {
        setGuardando(true);

        const datosActualizar = {
            nombre: formData.nombre,
            email: formData.email,
            rol_id: Number(formData.rol_id),
        };

        // Solo actualiza la contraseña si se ingresó una nueva.
        if (formData.password.trim() !== "") {
            datosActualizar.password = formData.password;
        }

        await updateUsuarios(token, id, datosActualizar);

        setMensaje("Usuario actualizado correctamente.");

        setTimeout(() => {
            router.push("/usuarios");
        }, 1200);
        } catch (error) {
        console.error("Error al actualizar usuario:", error);
        setError(error.message || "No se pudo actualizar el usuario.");
        } finally {
        setGuardando(false);
        }
    };

    if (cargando) {
        return (
        <div className="p-8 text-center text-gray-600">
            Cargando usuario...
        </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-100 p-6">
        <div className="mx-auto max-w-2xl rounded-xl bg-white p-8 shadow-md">
            <h1 className="mb-2 text-2xl font-bold text-gray-800">
            Editar usuario
            </h1>

            <p className="mb-6 text-sm text-gray-500">
            Modificá los datos del usuario seleccionado.
            </p>

            {error && (
            <div className="mb-4 rounded-lg bg-red-100 p-3 text-sm text-red-700">
                {error}
            </div>
            )}

            {mensaje && (
            <div className="mb-4 rounded-lg bg-green-100 p-3 text-sm text-green-700">
                {mensaje}
            </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
            <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                Nombre
                </label>

                <input
                type="text"
                name="nombre"
                value={formData.nombre}
                onChange={handleChange}
                required
                maxLength={50}
                className="w-full rounded-lg border border-gray-300 px-4 py-2 text-gray-800 outline-none focus:border-green-600"
                />
            </div>

            <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                Email
                </label>

                <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                maxLength={100}
                className="w-full rounded-lg border border-gray-300 px-4 py-2 text-gray-800 outline-none focus:border-green-600"
                />
            </div>

            <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                Rol
                </label>

                <select
                name="rol_id"
                value={formData.rol_id}
                onChange={handleChange}
                required
                className="w-full rounded-lg border border-gray-300 px-4 py-2 text-gray-800 outline-none focus:border-green-600"
                >
                <option value="1">Cliente</option>
                <option value="2">Técnico</option>
                <option value="3">Administrador</option>
                </select>
            </div>

            <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                Nueva contraseña
                </label>

                <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Dejar vacío para mantener la actual"
                className="w-full rounded-lg border border-gray-300 px-4 py-2 text-gray-800 outline-none focus:border-green-600"
                />

                <p className="mt-1 text-xs text-gray-500">
                Completá este campo solamente si querés cambiar la contraseña.
                </p>
            </div>

            <div className="flex justify-end gap-3 border-t border-gray-200 pt-5">
                <button
                type="button"
                onClick={() => router.push("/usuarios")}
                className="rounded-lg border border-gray-300 px-5 py-2 text-gray-700 transition hover:bg-gray-100"
                >
                Cancelar
                </button>

                <button
                type="submit"
                disabled={guardando}
                className="rounded-lg bg-green-700 px-5 py-2 font-medium text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                {guardando ? "Guardando..." : "Guardar cambios"}
                </button>
            </div>
            </form>
        </div>
        </div>
    );
    }

    export default function EditarUsuarioPage() {
    return (
        <RutaProtegida roles={["admin"]}>
        <EditarUsuarioContenido />
        </RutaProtegida>
    );
}
