"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { completarRegistro } from "@/lib/Usuario";

export default function CompletarRegistro() {
    const router = useRouter();

    const [token, setToken] = useState("");
    const [razon_social, setRazonSocial] = useState("");
    const [direccion, setDireccion] = useState("");
    const [contacto, setContacto] = useState("");
    const [cuit, setCuit] = useState("");
    const [situacion_fiscal, setSituacionFiscal] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [cargando, setCargando] = useState(false);

    useEffect(() => {
        const parametros = new URLSearchParams(window.location.search);
        const tokenUrl = parametros.get("token");

        if (tokenUrl) {
        setToken(tokenUrl);
        } else {
        setError("El enlace de registro no es válido o no contiene un token.");
        }
    }, []);

    const handleCompletarRegistro = async (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");

        if (!token) {
        setError("No se encontró el token de verificación.");
        return;
        }

        if (password.length < 8) {
        setError("La contraseña debe tener al menos 8 caracteres.");
        return;
        }

        if (password !== confirmPassword) {
        setError("Las contraseñas no coinciden.");
        return;
        }

        if (!/^\d{11}$/.test(cuit)) {
        setError("El CUIT debe contener exactamente 11 números.");
        return;
        }

        try {
        setCargando(true);

        const datos = {
            razon_social,
            direccion,
            contacto,
            cuit,
            situacion_fiscal,
            password,
        };

        const respuesta = await completarRegistro(token, datos);

        setSuccess(
            respuesta.mensaje ||
            "Tu registro se completó correctamente."
        );
        } catch (err) {
        console.error(err);
        setError(err.message || "No se pudo completar el registro.");
        } finally {
        setCargando(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[var(--secondary)] to-[var(--active-bg)] transition-colors px-4 pt-24 pb-8">
        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-3xl shadow-xl p-6 max-w-xl w-full">

            <h1 className="text-3xl font-extrabold text-center text-[var(--brand)] mb-3">
            Completar Registro
            </h1>

            <p className="text-center text-[var(--foreground)] mb-6">
            Completá los datos de tu empresa para finalizar el alta de tu cuenta.
            </p>

            {success ? (
            <div className="space-y-5">
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <p className="text-green-700 text-sm">
                    {success}
                </p>
                </div>

                <button
                type="button"
                onClick={() => router.push("/auth/login")}
                className="w-full bg-[var(--verde-oscuro)] text-white py-2 rounded-lg font-semibold hover:bg-[var(--primary-hover)] transition-colors shadow-md"
                >
                Ir a iniciar sesión
                </button>
            </div>
            ) : (
            <form onSubmit={handleCompletarRegistro} className="space-y-4">

                <div>
                <label className="block text-[var(--foreground)] font-medium mb-1">
                    Razón Social
                </label>
                <input
                    type="text"
                    value={razon_social}
                    onChange={(e) => setRazonSocial(e.target.value)}
                    placeholder="Ingresá la razón social"
                    required
                    disabled={cargando}
                    className="w-full px-4 py-2 border border-[var(--border)] rounded-lg focus:ring-2 focus:ring-[var(--verde-medio)] focus:outline-none placeholder-gray-400 text-[var(--foreground)] disabled:opacity-60"
                />
                </div>

                <div>
                <label className="block text-[var(--foreground)] font-medium mb-1">
                    Dirección
                </label>
                <input
                    type="text"
                    value={direccion}
                    onChange={(e) => setDireccion(e.target.value)}
                    placeholder="Ingresá la dirección"
                    required
                    disabled={cargando}
                    className="w-full px-4 py-2 border border-[var(--border)] rounded-lg focus:ring-2 focus:ring-[var(--verde-medio)] focus:outline-none placeholder-gray-400 text-[var(--foreground)] disabled:opacity-60"
                />
                </div>

                <div>
                <label className="block text-[var(--foreground)] font-medium mb-1">
                    Contacto
                </label>
                <input
                    type="text"
                    value={contacto}
                    onChange={(e) => setContacto(e.target.value)}
                    placeholder="Ingresá un teléfono o contacto"
                    required
                    disabled={cargando}
                    className="w-full px-4 py-2 border border-[var(--border)] rounded-lg focus:ring-2 focus:ring-[var(--verde-medio)] focus:outline-none placeholder-gray-400 text-[var(--foreground)] disabled:opacity-60"
                />
                </div>

                <div>
                <label className="block text-[var(--foreground)] font-medium mb-1">
                    CUIT
                </label>
                <input
                    type="text"
                    inputMode="numeric"
                    maxLength={11}
                    value={cuit}
                    onChange={(e) => setCuit(e.target.value.replace(/\D/g, ""))}
                    placeholder="Ej: 20123456789"
                    required
                    disabled={cargando}
                    className="w-full px-4 py-2 border border-[var(--border)] rounded-lg focus:ring-2 focus:ring-[var(--verde-medio)] focus:outline-none placeholder-gray-400 text-[var(--foreground)] disabled:opacity-60"
                />
                </div>

                <div>
                <label className="block text-[var(--foreground)] font-medium mb-1">
                    Situación Fiscal
                </label>
                <select
                    value={situacion_fiscal}
                    onChange={(e) => setSituacionFiscal(e.target.value)}
                    required
                    disabled={cargando}
                    className="w-full px-4 py-2 border border-[var(--border)] rounded-lg focus:ring-2 focus:ring-[var(--verde-medio)] focus:outline-none text-[var(--foreground)] disabled:opacity-60"
                >
                    <option value="">Seleccioná una opción</option>
                    <option value="Responsable Inscripto">Responsable Inscripto</option>
                    <option value="Monotributista">Monotributista</option>
                    <option value="Exento">Exento</option>
                    <option value="Consumidor Final">Consumidor Final</option>
                </select>
                </div>

                <div>
                <label className="block text-[var(--foreground)] font-medium mb-1">
                    Contraseña
                </label>
                <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Ingresá una contraseña"
                    minLength={8}
                    required
                    disabled={cargando}
                    className="w-full px-4 py-2 border border-[var(--border)] rounded-lg focus:ring-2 focus:ring-[var(--verde-medio)] focus:outline-none placeholder-gray-400 text-[var(--foreground)] disabled:opacity-60"
                />
                <p className="text-xs text-gray-500 mt-1">
                    Debe tener al menos 8 caracteres.
                </p>
                </div>

                <div>
                <label className="block text-[var(--foreground)] font-medium mb-1">
                    Confirmar Contraseña
                </label>
                <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Volvé a ingresar la contraseña"
                    required
                    disabled={cargando}
                    className="w-full px-4 py-2 border border-[var(--border)] rounded-lg focus:ring-2 focus:ring-[var(--verde-medio)] focus:outline-none placeholder-gray-400 text-[var(--foreground)] disabled:opacity-60"
                />
                </div>

                {error && (
                <p className="text-[var(--danger-text)] text-sm">
                    {error}
                </p>
                )}

                <button
                type="submit"
                disabled={cargando || !token}
                className="w-full bg-[var(--verde-oscuro)] text-white py-2 rounded-lg font-semibold hover:bg-[var(--primary-hover)] transition-colors shadow-md disabled:opacity-60 disabled:cursor-not-allowed"
                >
                {cargando ? "Guardando..." : "Completar registro"}
                </button>

            </form>
            )}
        </div>
        </div>
    );
}
