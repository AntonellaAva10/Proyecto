
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { getUsuarios, eliminarUsuario } from "@/lib/Usuario";
import { useAuth } from "@/app/context/authcontext";
import RutaProtegida from "@/app/components/rutasProtegidas";

// Contenido de usuarios
function ListadoUsuariosContenido() {
  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const router = useRouter();
  const { token } = useAuth();

  // Obtener usuarios
  useEffect(() => {
    if (!token) return;

    getUsuarios(token)
      .then((data) => {
        setUsuarios(data);
      })
      .catch((err) => {
        setError(err.message);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [token]);

  // Eliminar usuario
  const handleEliminar = async (id_usuario) => {
    if (!confirm("¿Seguro que querés eliminar este usuario?")) {
      return;
    }

    try {
      await eliminarUsuario(token, id_usuario);

      setUsuarios((prev) =>
        prev.filter((u) => u.id_usuario !== id_usuario)
      );
    } catch (err) {
      alert("Error al eliminar: " + err.message);
    }
  };

  if (loading) {
    return (
      <p className="p-8 text-gray-800 bg-white">
        Cargando usuarios...
      </p>
    );
  }

  if (error) {
    return (
      <p className="p-8 text-red-600 bg-white">
        {error}
      </p>
    );
  }

  return (
    <div className="p-8 bg-white min-h-screen text-gray-800">

      {/* Encabezado */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold text-gray-900">
          Listado de Usuarios
        </h1>

      </div>

      {/* Tabla */}
      <div className="overflow-x-auto shadow-lg rounded-lg bg-white">

        <table className="min-w-full border border-gray-200 divide-y divide-gray-200 text-gray-800">

          <thead className="bg-gray-200 text-gray-900">
            <tr>
              {[
                "ID",
                "Nombre",
                "Email",
                "Rol",
                "Fecha Creación",
                "Fecha Actualización",
                "Acciones",
              ].map((title) => (
                <th
                  key={title}
                  className="px-4 py-3 text-left text-sm font-semibold text-gray-900 border-b border-gray-300"
                >
                  {title}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-200 bg-white">
            {usuarios.length > 0 ? (
              usuarios.map((usuario) => (
                <tr
                  key={usuario.id_usuario}
                  className="hover:bg-gray-100 transition-colors"
                >
                  <td className="px-4 py-3 text-gray-800">
                    {usuario.id_usuario}
                  </td>

                  <td className="px-4 py-3 text-gray-800">
                    {usuario.nombre}
                  </td>

                  <td className="px-4 py-3 text-gray-800">
                    {usuario.email}
                  </td>

                  <td className="px-4 py-3 text-gray-800">
                    {usuario.rol || usuario.rol_id}
                  </td>

                  <td className="px-4 py-3 text-gray-800">
                    {usuario.fecha_creacion
                      ? new Date(usuario.fecha_creacion).toLocaleDateString("es-AR")
                      : "—"}
                  </td>

                  <td className="px-4 py-3 text-gray-800">
                    {usuario.fecha_actualizacion
                      ? new Date(usuario.fecha_actualizacion).toLocaleDateString("es-AR")
                      : "—"}
                  </td>

                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-2">

                      {/* Editar */}
                      <button
                        className="bg-yellow-500 text-white px-3 py-1 rounded-lg hover:bg-yellow-600"
                        onClick={() =>
                          router.push(`/usuarios/${usuario.id_usuario}/editar`)
                        }
                      >
                        Editar
                      </button>

                      {/* Eliminar */}
                      <button
                        className="bg-red-600 text-white px-3 py-1 rounded-lg hover:bg-red-700"
                        onClick={() =>
                          handleEliminar(usuario.id_usuario)
                        }
                      >
                        Eliminar
                      </button>

                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan="7"
                  className="text-center px-4 py-6 text-gray-500"
                >
                  No hay usuarios registrados.
                </td>
              </tr>
            )}
          </tbody>

        </table>
      </div>
    </div>
  );
}

// Página protegida
export default function ListadoUsuarios() {
  return (
    <RutaProtegida rol="admin">
      <ListadoUsuariosContenido />
    </RutaProtegida>
  );
}
