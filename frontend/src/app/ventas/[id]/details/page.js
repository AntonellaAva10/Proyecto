
"use client";

import { useEffect, useState } from "react";
import { getVentaById } from "@/lib/VentaRepuesto";
import { useParams, useRouter } from "next/navigation";

export default function DetallesVenta() {
    const { id } = useParams();
    const router = useRouter();

    const [venta, setVenta] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const token = localStorage.getItem("token");

        if (!token) {
        setError("No se encontró token");
        setLoading(false);
        return;
        }

        getVentaById(id, token)
        .then((data) => setVenta(data))
        .catch((err) => setError(err.message))
        .finally(() => setLoading(false));
    }, [id]);

    if (loading) return <p className="p-8">Cargando venta...</p>;

    if (error)
        return (
        <p className="p-8 text-red-600">
            Error: {error}
        </p>
        );

    if (!venta)
        return (
        <p className="p-8 text-gray-600">
            Venta no encontrada.
        </p>
        );

    const presupuesto = venta.presupuesto;

    return (
        <div className="min-h-screen p-8 bg-gray-100 text-gray-800">
        <div className="max-w-3xl mx-auto bg-gray-50 shadow-lg rounded-lg p-8">

            <div className="flex items-center justify-between mb-6">
            <h1 className="text-3xl font-bold">
                Detalles de la Venta
            </h1>

            <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-lg font-semibold">
                Venta #{venta.id_venta}
            </span>
            </div>

            <div className="space-y-4">

            <div className="border-b pb-3">
                <h2 className="text-xl font-semibold mb-3">
                Información de la Venta
                </h2>

                <p>
                <strong>ID Venta:</strong>{" "}
                {venta.id_venta}
                </p>

                <p>
                <strong>Fecha:</strong>{" "}
                {venta.fecha || "—"}
                </p>

                <p>
                <strong>Fecha de creación:</strong>{" "}
                {venta.fecha_creacion || "—"}
                </p>

                <p>
                <strong>Última actualización:</strong>{" "}
                {venta.fecha_actualizacion || "—"}
                </p>
            </div>

            <div className="border-b pb-3">
                <h2 className="text-xl font-semibold mb-3">
                Información del Presupuesto
                </h2>

                <p>
                <strong>N.º Presupuesto:</strong>{" "}
                {presupuesto?.id_presupuesto || "—"}
                </p>

                <p>
                <strong>Cliente:</strong>{" "}
                {presupuesto?.cliente?.razon_social || "—"}
                </p>

                <p>
                <strong>Fecha del presupuesto:</strong>{" "}
                {presupuesto?.fecha || "—"}
                </p>

                <p>
                <strong>Estado:</strong>{" "}
                {presupuesto?.estado || "—"}
                </p>

                <p>
                <strong>Detalle:</strong>{" "}
                {presupuesto?.detalle || "—"}
                </p>
            </div>

            <div className="bg-green-50 border border-green-200 rounded-lg p-5">
                <p className="text-lg font-semibold">
                Importe Total
                </p>

                <p className="text-3xl font-bold text-green-700">
                $
                {Number(
                    presupuesto?.costo_total || 0
                ).toLocaleString("es-AR")}
                </p>
            </div>
            </div>

            <div className="flex justify-end gap-3 mt-8">
            <button
                className="bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600"
                onClick={() => router.push("/ventas")}
            >
                Volver
            </button>

            <button
                className="bg-yellow-500 text-white px-4 py-2 rounded-lg hover:bg-yellow-600"
                onClick={() =>
                router.push(`/ventas/${venta.id_venta}/edit`)
                }
            >
                Editar Venta
            </button>
            </div>
        </div>
        </div>
    );
}
