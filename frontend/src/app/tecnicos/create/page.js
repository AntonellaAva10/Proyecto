
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  createTecnico,
  getUsuariosDisponibles,
} from "../../../lib/Tecnico";

export default function RegisterTecnico() {
  const router = useRouter();

  const [usuarios, setUsuarios] = useState([]);

  const [form, setForm] = useState({
    id_usuario: "",
    nombre: "",
    apellido: "",
    direccion: "",
    mail: "",
    telefono: "",
  });

  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [cargandoUsuarios, setCargandoUsuarios] = useState(true);

  // Cargar usuarios disponibles
  useEffect(() => {
    const cargarUsuarios = async () => {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          throw new Error("No se encontró el token de autenticación");
        }

        const data = await getUsuariosDisponibles(token);
        setUsuarios(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setCargandoUsuarios(false);
      }
    };

    cargarUsuarios();
  }, []);

  // Seleccionar usuario y completar nombre y mail
  const handleUsuarioChange = (e) => {
    const idUsuario = e.target.value;

    const usuarioSeleccionado = usuarios.find(
      (usuario) => String(usuario.id_usuario) === idUsuario
    );

    if (!usuarioSeleccionado) {
      setForm({
        id_usuario: "",
        nombre: "",
        apellido: "",
        direccion: "",
        mail: "",
        telefono: "",
      });
      return;
    }

    setForm((prev) => ({
      ...prev,
      id_usuario: usuarioSeleccionado.id_usuario,
      nombre: usuarioSeleccionado.nombre,
      mail: usuarioSeleccionado.email,
    }));
  };

  // Actualizar los demás campos
  const handleChange = (e) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  // Registrar técnico
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const token = localStorage.getItem("token");

      if (!token) {
        throw new Error("No se encontró el token de autenticación");
      }

      if (!form.id_usuario) {
        throw new Error("Debés seleccionar un usuario");
      }

      // Preparar datos para el backend
      const datosTecnico = {
        usuario_id: Number(form.id_usuario),
        apellido: form.apellido,
        direccion: form.direccion,
        telefono: form.telefono,
      };

      console.log("Datos enviados al backend:", datosTecnico);

      await createTecnico(datosTecnico, token);

      router.push("/tecnicos");
    } catch (err) {
      console.error("Error al registrar técnico:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto min-h-screen bg-white p-4 text-black">

      <h1 className="mb-4 text-2xl font-bold">
        Registrar Técnico
      </h1>

      {error && (
        <p className="mb-4 rounded bg-red-50 p-3 text-red-600">
          {error}
        </p>
      )}

      <form
        onSubmit={handleSubmit}
        className="max-w-lg space-y-4"
      >
        {/* Seleccionar usuario */}
        <div>
          <label className="mb-1 block">
            Seleccionar usuario
          </label>

          <select
            value={form.id_usuario}
            onChange={handleUsuarioChange}
            className="w-full rounded border border-gray-300 p-2"
            required
            disabled={cargandoUsuarios || usuarios.length === 0}
          >
            <option value="">
              {cargandoUsuarios
                ? "Cargando usuarios..."
                : usuarios.length === 0
                  ? "No hay usuarios disponibles"
                  : "Seleccionar usuario"}
            </option>

            {usuarios.map((usuario) => (
              <option
                key={usuario.id_usuario}
                value={usuario.id_usuario}
              >
                {usuario.nombre} - {usuario.email}
              </option>
            ))}
          </select>
        </div>

        {/* Nombre automático */}
        <div>
          <label className="mb-1 block">
            Nombre
          </label>

          <input
            type="text"
            value={form.nombre}
            readOnly
            className="w-full rounded border border-gray-300 bg-gray-100 p-2"
          />
        </div>

        {/* Apellido */}
        <div>
          <label className="mb-1 block">
            Apellido
          </label>

          <input
            type="text"
            name="apellido"
            value={form.apellido}
            onChange={handleChange}
            className="w-full rounded border border-gray-300 p-2"
            required
          />
        </div>

        {/* Dirección */}
        <div>
          <label className="mb-1 block">
            Dirección
          </label>

          <input
            type="text"
            name="direccion"
            value={form.direccion}
            onChange={handleChange}
            className="w-full rounded border border-gray-300 p-2"
            required
          />
        </div>

        {/* Mail automático */}
        <div>
          <label className="mb-1 block">
            Mail
          </label>

          <input
            type="email"
            value={form.mail}
            readOnly
            className="w-full rounded border border-gray-300 bg-gray-100 p-2"
          />
        </div>

        {/* Teléfono */}
        <div>
          <label className="mb-1 block">
            Teléfono
          </label>

          <input
            type="tel"
            name="telefono"
            value={form.telefono}
            onChange={handleChange}
            className="w-full rounded border border-gray-300 p-2"
            required
          />
        </div>

        {/* Botones */}
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => router.push("/tecnicos")}
            className="rounded bg-gray-200 px-4 py-2 text-gray-800 hover:bg-gray-300"
          >
            Cancelar
          </button>

          <button
            type="submit"
            className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
            disabled={loading || cargandoUsuarios || !form.id_usuario}
          >
            {loading ? "Guardando..." : "Registrar"}
          </button>
        </div>
      </form>
    </div>
  );
}
