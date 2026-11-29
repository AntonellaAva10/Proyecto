
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { getInformeById } from "@/lib/Informe";

export default function DetalleInforme() {
  const params = useParams();
  const router = useRouter();

  const [informe, setInforme] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const cargarInforme = async () => {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          setError("No hay un token de autenticación.");
          return;
        }

        const data = await getInformeById(params.id, token);
        setInforme(data);
      } catch (err) {
        console.error("Error al cargar el informe:", err);
        setError(err.message || "No se pudo cargar el informe.");
      } finally {
        setLoading(false);
      }
    };

    if (params.id) {
      cargarInforme();
    }
  }, [params.id]);

  const formatearFecha = (fecha) => {
    if (!fecha) return "No disponible";

    return new Date(fecha).toLocaleDateString("es-AR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  if (loading) {
    return (
      <div className="p-6 text-center text-gray-800">
        Cargando informe...
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 max-w-3xl mx-auto text-gray-800">
        <p className="text-red-600 mb-4">{error}</p>

        <button
          onClick={() => router.push("/informes")}
          className="bg-gray-600 text-white px-4 py-2 rounded hover:bg-gray-700"
        >
          Volver a informes
        </button>
      </div>
    );
  }

  if (!informe) {
    return (
      <div className="p-6 text-center text-gray-800">
        No se encontró el informe.
      </div>
    );
  }

  return (
    <div className="p-6 max-w-3xl mx-auto text-gray-800 bg-white min-h-screen">

      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">
          Detalle del Informe #{informe.id_informe}
        </h1>

        <button
          onClick={() => router.push("/informes")}
          className="bg-gray-600 text-white px-4 py-2 rounded hover:bg-gray-700"
        >
          Volver
        </button>
      </div>

      <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-6 space-y-5">

        {/* Información general */}
        <div>
          <h2 className="text-lg font-semibold text-blue-700 mb-3">
            Información general
          </h2>

          <p className="mb-2 text-gray-800">
            <strong>ID del informe:</strong> {informe.id_informe}
          </p>

          <p className="mb-2 font-semibold text-gray-800">
            Descripción del trabajo:
          </p>

          <p className="bg-gray-50 text-gray-800 p-3 rounded">
            {informe.descripcion_trabajo}
          </p>

          <p className="font-semibold mt-4 mb-2 text-gray-800">
            Observaciones:
          </p>

          <p className="bg-gray-50 text-gray-800 p-3 rounded">
            {informe.observaciones}
          </p>
        </div>

        <hr className="border-gray-200" />

        {/* Servicio asociado */}
        <div>
          <h2 className="text-lg font-semibold text-blue-700 mb-3">
            Servicio asociado
          </h2>

          {informe.servicio ? (
            <>
              <p className="mb-2 text-gray-800">
                <strong>ID del servicio:</strong>{" "}
                {informe.servicio.id_servicio}
              </p>

              <p className="text-gray-800">
                <strong>Fecha de inicio:</strong>{" "}
                {formatearFecha(informe.servicio.fecha_inicio)}
              </p>
            </>
          ) : (
            <p className="text-gray-500">
              No hay información del servicio asociado.
            </p>
          )}
        </div>

        <hr className="border-gray-200" />

        {/* Técnico responsable */}
        <div>
          <h2 className="text-lg font-semibold text-blue-700 mb-3">
            Técnico responsable
          </h2>

          {informe.tecnico ? (
            <>
              <p className="text-gray-800 mb-2">
                <strong>Nombre:</strong>{" "}
                {informe.tecnico.nombre} {informe.tecnico.apellido}
              </p>

              <p className="text-gray-800">
                <strong>ID del técnico:</strong>{" "}
                {informe.tecnico.id_tecnico}
              </p>
            </>
          ) : (
            <p className="text-gray-500">
              No hay información del técnico asociado.
            </p>
          )}
        </div>

        <hr className="border-gray-200" />

        {/* Fechas */}
        <div>
          <h2 className="text-lg font-semibold text-blue-700 mb-3">
            Fechas del informe
          </h2>

          <p className="mb-2 text-gray-800">
            <strong>Fecha de creación:</strong>{" "}
            {formatearFecha(informe.fecha_creacion)}
          </p>

          <p className="text-gray-800">
            <strong>Última actualización:</strong>{" "}
            {formatearFecha(informe.fecha_actualizacion)}
          </p>
        </div>

      </div>
    </div>
  );
}
