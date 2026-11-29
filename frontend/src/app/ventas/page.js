
"use client";

import { useEffect, useState } from "react";
import { getVentas, eliminarVenta } from "@/lib/VentaRepuesto";
import { useRouter } from "next/navigation";
// import RutaProtegida from "@/app/components/rutasProtegidas";

export default function ListadoVentas() {
  const [ventas, setVentas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      setError("No se encontró token");
      setLoading(false);
      return;
    }

    getVentas(token)
      .then((data) => setVentas(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  // Eliminar venta
  const handleEliminar = async (id_venta) => {
    if (!confirm("¿Seguro que querés eliminar esta venta?")) return;

    try {
      const token = localStorage.getItem("token");

      await eliminarVenta(id_venta, token);

      setVentas((prev) =>
        prev.filter((v) => v.id_venta !== id_venta)
      );
    } catch (err) {
      alert("Error al eliminar: " + err.message);
    }
  };

  if (loading) return <p>Cargando ventas...</p>;

  if (error)
    return (
      <p className="text-red-600">
        Error: {error}
      </p>
    );

  return (
    <div className="min-h-screen p-8 bg-gray-100 text-gray-800">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold">
          Listado de Venta de Repuestos
        </h1>

        <button
          className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600"
          onClick={() => router.push("/ventas/create")}
        >
          + Registrar Venta
        </button>
      </div>

      <div className="overflow-x-auto shadow-lg rounded-lg bg-gray-50">
        <table className="min-w-full border border-gray-200 divide-y divide-gray-200">
          <thead className="bg-gray-200">
            <tr>
              {[
                "ID",
                "Presupuesto",
                "Cliente",
                "Fecha",
                "Importe",
                "Creación",
                "Actualización",
                "Acciones",
              ].map((t) => (
                <th
                  key={t}
                  className="px-4 py-2 text-left text-sm font-semibold text-gray-800"
                >
                  {t}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-200">
            {ventas.map((v) => (
              <tr
                key={v.id_venta}
                className="hover:bg-gray-300/20"
              >
                <td className="px-4 py-2">
                  {v.id_venta}
                </td>

                <td className="px-4 py-2">
                  #{v.presupuesto_id}
                </td>

                <td className="px-4 py-2">
                  {v.presupuesto?.cliente?.razon_social || "—"}
                </td>

                <td className="px-4 py-2">
                  {v.fecha}
                </td>

                <td className="px-4 py-2">
                  $
                  {Number(
                    v.presupuesto?.costo_total || 0
                  ).toLocaleString("es-AR")}
                </td>

                <td className="px-4 py-2">
                  {v.fecha_creacion}
                </td>

                <td className="px-4 py-2">
                  {v.fecha_actualizacion}
                </td>

                <td className="px-4 py-2 flex space-x-2">
                  <button
                    className="bg-blue-500 text-white px-3 py-1 rounded-lg hover:bg-blue-600"
                    onClick={() =>
                      router.push(
                        `/ventas/${v.id_venta}/details`
                      )
                    }
                  >
                    Detalles
                  </button>

                  <button
                    className="bg-yellow-500 text-white px-3 py-1 rounded-lg hover:bg-yellow-600"
                    onClick={() =>
                      router.push(
                        `/ventas/${v.id_venta}/edit`
                      )
                    }
                  >
                    Editar
                  </button>

                  <button
                    className="bg-red-600 text-white px-3 py-1 rounded-lg hover:bg-red-700"
                    onClick={() => handleEliminar(v.id_venta)}
                  >
                    Eliminar
                  </button>
                </td>
              </tr>
            ))}

            {ventas.length === 0 && (
              <tr>
                <td
                  colSpan={8}
                  className="text-center p-4 text-gray-500"
                >
                  No hay ventas de repuestos cargadas aún.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
