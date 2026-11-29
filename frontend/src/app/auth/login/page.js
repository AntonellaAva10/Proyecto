"use client";

import { useState, useContext } from "react";
import { useRouter } from "next/navigation";
import { AuthContext } from "@/app/context/authcontext";
import { login } from "@/lib/Usuario";

export default function Page() {
  const router = useRouter();
  const { loginUser } = useContext(AuthContext);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const data = await login(email, password);

      // Convertir el ID del rol en su nombre
      const roles = {
        1: "cliente",
        2: "tecnico",
        3: "admin",
      };

      const usuario = {
        nombre: data.nombre,
        email: data.email,
        rol_id: data.rol_id,
        rol: roles[data.rol_id],
      };

      // Verificar respuesta
      if (!data.token || !usuario.rol) {
        throw new Error(
          "Token o rol inválido"
        );
      }

      // Guardar sesión
      loginUser(data.token, usuario);

      // Redirigir
      router.push("/dashboard");

    } catch (err) {
      console.error("Error al iniciar sesión:", err);

      setError(
        "Credenciales inválidas o error al iniciar sesión"
      );
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[var(--secondary)] to-[var(--active-bg)] transition-colors">
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-3xl shadow-xl p-10 max-w-md w-full transform transition-all duration-300 hover:scale-[1.01]">

        <h1 className="text-3xl font-extrabold text-center text-[var(--brand)] mb-6">
          Bienvenido
        </h1>

        <p className="text-center text-[var(--foreground)] mb-8">
          Inicia sesión para continuar
        </p>

        <form
          onSubmit={handleLogin}
          className="space-y-5"
        >

          <div>
            <label className="block text-[var(--foreground)] font-medium mb-2">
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
            <label className="block text-[var(--foreground)] font-medium mb-2">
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

          {error && (
            <p className="text-[var(--danger-text)] text-sm">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="w-full bg-[var(--verde-oscuro)] text-white py-2 rounded-lg font-semibold hover:bg-[var(--primary-hover)] transition-colors duration-200 shadow-md"
          >
            Ingresar
          </button>

        </form>
      </div>
    </div>
  );
}