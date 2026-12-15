"use client";

import { useState } from "react";
import { register } from "@/lib/Usuario";

export default function Register() {
  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [cargando, setCargando] = useState(false);

  const handleRegistro = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    try {
      setCargando(true);

      const data = await register(nombre, email);

      setSuccess(
        data.mensaje ||
          "Te enviamos un correo electrónico para completar tu registro. Revisá tu bandeja de entrada."
      );

      setNombre("");
      setEmail("");
    } catch (err) {
      console.error(err);

      if (err.message.includes("409")) {
        setError("Este email ya está registrado");
      } else {
        setError(err.message || "Ocurrió un error al registrarse");
      }
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[var(--secondary)] to-[var(--active-bg)] transition-colors px-4 pt-24 pb-8">

      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-3xl shadow-xl p-6 max-w-md w-full transform transition-all duration-300 hover:scale-[1.01]">

        <h1 className="text-3xl font-extrabold text-center text-[var(--brand)] mb-3">
          Crear Cuenta
        </h1>

        <p className="text-center text-[var(--foreground)] mb-5">
          Solicitá el alta de tu cuenta
        </p>

        <form onSubmit={handleRegistro} className="space-y-3">

          <div>
            <label className="block text-[var(--foreground)] font-medium mb-1">
              Nombre
            </label>

            <input
              type="text"
              placeholder="Ingresá tu nombre"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              required
              disabled={cargando || !!success}
              className="w-full px-4 py-2 border border-[var(--border)] rounded-lg focus:ring-2 focus:ring-[var(--verde-medio)] focus:outline-none transition-all duration-200 placeholder-gray-400 text-[var(--foreground)] disabled:opacity-60"
            />
          </div>

          <div>
            <label className="block text-[var(--foreground)] font-medium mb-1">
              Correo Electrónico
            </label>

            <input
              type="email"
              placeholder="Ingresá tu correo"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={cargando || !!success}
              className="w-full px-4 py-2 border border-[var(--border)] rounded-lg focus:ring-2 focus:ring-[var(--verde-medio)] focus:outline-none transition-all duration-200 placeholder-gray-400 text-[var(--foreground)] disabled:opacity-60"
            />
          </div>

          {error && (
            <p className="text-[var(--danger-text)] text-sm">
              {error}
            </p>
          )}

          {success && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-3">
              <p className="text-green-700 text-sm">
                {success}
              </p>
              <p className="text-green-700 text-sm mt-2">
                Si no encontrás el correo, revisá también la carpeta de spam.
              </p>
            </div>
          )}

          <button
            type="submit"
            disabled={cargando || !!success}
            className="w-full bg-[var(--verde-oscuro)] text-white py-2 rounded-lg font-semibold hover:bg-[var(--primary-hover)] transition-colors duration-200 shadow-md disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {cargando ? "Enviando..." : success ? "Solicitud enviada" : "Registrarse"}
          </button>

        </form>

        <p className="text-center text-[var(--foreground)] text-sm mt-4">
          ¿Ya tenés cuenta?{" "}
          <a
            href="/auth/login"
            className="text-[var(--brand)] font-semibold hover:underline"
          >
            Iniciá sesión
          </a>
        </p>

      </div>
    </div>
  );
}