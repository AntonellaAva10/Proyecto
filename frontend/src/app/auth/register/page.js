
"use client";

import { useState } from "react";
import { register } from "@/lib/Usuario";
import { useRouter } from "next/navigation";

export default function Register() {
  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const router = useRouter();

  const handleRegistro = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (password !== confirmPassword) {
      setError("Las contraseñas no coinciden");
      return;
    }

    try {
      const data = await register(nombre, email, password);
      setSuccess(data.mensaje);
      setTimeout(() => router.push("/auth/login"), 2000);
    } catch (err) {
      console.error(err);

      if (err.message.includes("409")) {
        setError("Este email ya está registrado");
      } else {
        setError(err.message || "Ocurrió un error al registrarse");
      }
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[var(--secondary)] to-[var(--active-bg)] transition-colors px-4 pt-24 pb-8">

      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-3xl shadow-xl p-6 max-w-md w-full transform transition-all duration-300 hover:scale-[1.01]">

        <h1 className="text-3xl font-extrabold text-center text-[var(--brand)] mb-3">
          Crear Cuenta
        </h1>

        <p className="text-center text-[var(--foreground)] mb-5">
          Solicitar el alta
        </p>

        <form onSubmit={handleRegistro} className="space-y-3">

          <div>
            <label className="block text-[var(--foreground)] font-medium mb-1">
              Nombre
            </label>
            <input
              type="text"
              placeholder="Ingresa tu nombre"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              required
              className="w-full px-4 py-2 border border-[var(--border)] rounded-lg focus:ring-2 focus:ring-[var(--verde-medio)] focus:outline-none transition-all duration-200 placeholder-gray-400 text-[var(--foreground)]"
            />
          </div>

          <div>
            <label className="block text-[var(--foreground)] font-medium mb-1">
              Correo Electrónico
            </label>
            <input
              type="email"
              placeholder="Ingresa tu correo"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-4 py-2 border border-[var(--border)] rounded-lg focus:ring-2 focus:ring-[var(--verde-medio)] focus:outline-none transition-all duration-200 placeholder-gray-400 text-[var(--foreground)]"
            />
          </div>

          <div>
            <label className="block text-[var(--foreground)] font-medium mb-1">
              Contraseña
            </label>
            <input
              type="password"
              placeholder="Ingresa tu contraseña"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full px-4 py-2 border border-[var(--border)] rounded-lg focus:ring-2 focus:ring-[var(--verde-medio)] focus:outline-none transition-all duration-200 placeholder-gray-400 text-[var(--foreground)]"
            />
          </div>

          <div>
            <label className="block text-[var(--foreground)] font-medium mb-1">
              Confirmar Contraseña
            </label>
            <input
              type="password"
              placeholder="Confirma tu contraseña"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              className="w-full px-4 py-2 border border-[var(--border)] rounded-lg focus:ring-2 focus:ring-[var(--verde-medio)] focus:outline-none transition-all duration-200 placeholder-gray-400 text-[var(--foreground)]"
            />
          </div>

          {error && (
            <p className="text-[var(--danger-text)] text-sm">
              {error}
            </p>
          )}

          {success && (
            <p className="text-green-600 text-sm">
              {success}
            </p>
          )}

          <button
            type="submit"
            className="w-full bg-[var(--verde-oscuro)] text-white py-2 rounded-lg font-semibold hover:bg-[var(--primary-hover)] transition-colors duration-200 shadow-md"
          >
            Registrarse
          </button>

        </form>

        <p className="text-center text-[var(--foreground)] text-sm mt-4">
          ¿Ya tienes cuenta?{" "}
          <a
            href="/auth/login"
            className="text-[var(--brand)] font-semibold hover:underline"
          >
            Inicia sesión
          </a>
        </p>

      </div>
    </div>
  );
}
