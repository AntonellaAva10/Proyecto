
"use client";

import { useEffect, useState } from "react";
import {
    getVentaById,
    editarVenta,
    getVentas,
} from "@/lib/VentaRepuesto";
import { getPresupuestos } from "@/lib/Presupuesto";
import { useParams, useRouter } from "next/navigation";

export default function EditarVenta() {
    const { id } = useParams();
    const router = useRouter();

    const [venta, setVenta] = useState(null);
    const [presupuestos, setPresupuestos] = useState([]);
    const [ventas, setVentas] = useState([]);

    const [presupuestoSeleccionado, setPresupuestoSeleccionado] =
        useState("");

    const [fecha, setFecha] = useState("");

    const [loading, setLoading] = useState(true);
    const [guardando, setGuardando] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        const token = localStorage.getItem("token");

        if (!token) {
        setError("No se encontró token");
        setLoading(false);
        return;
        }

        Promise.all([
        getVentaById(id, token),
        getPresupuestos(token),
        getVentas(token),
        ])
        .then(([dataVenta, dataPresupuestos, dataVentas]) => {
            setVenta(dataVenta);
            setPresupuestos(dataPresupuestos);
            setVentas(dataVentas);

            setPresupuestoSeleccionado(
            String(dataVenta.presupuesto_id)
            );

            setFecha(
            dataVenta.fecha
                ? String(dataVenta.fecha).slice(0, 10)
                : ""
            );
        })
        .catch((err) => setError(err.message))
        .finally(() => setLoading(false));
    }, [id]);

    // Presupuesto actual
    const presupuestoActual = presupuestos.find(
        (p) =>
        Number(p.id_presupuesto) ===
        Number(presupuestoSeleccionado)
    );

    // IDs de presupuestos usados por otras ventas
    const presupuestosUsadosPorOtrasVentas = ventas
        .filter((v) => Number(v.id_venta) !== Number(id))
        .map((v) => Number(v.presupuesto_id));

    // Presupuestos disponibles para esta venta
    const presupuestosDisponibles = presupuestos.filter(
        (p) =>
        p.activo === 0 &&
        p.estado === "finalizado" &&
        (
            Number(p.id_presupuesto) ===
            Number(venta?.presupuesto_id) ||
            !presupuestosUsadosPorOtrasVentas.includes(
            Number(p.id_presupuesto)
            )
        )
    );

    const handleEditarVenta = async (e) => {
        e.preventDefault();
        setError("");

        if (!presupuestoSeleccionado) {
        setError("Debés seleccionar un presupuesto");
        return;
        }

        if (!fecha) {
        setError("Debés ingresar la fecha");
        return;
        }

        try {
        setGuardando(true);

        const token = localStorage.getItem("token");

        const data = {
            presupuesto_id: Number(presupuestoSeleccionado),
            fecha,
        };

        await editarVenta(id, data, token);

        alert("Venta actualizada correctamente");

        router.push("/ventas");
        } catch (err) {
        setError(err.message || "Error al actualizar la venta");
        } finally {
        setGuardando(false);
        }
    };

    if (loading) {
        return <p className="p-8">Cargando venta...</p>;
    }

    if (error && !venta) {
        return (
        <p className="p-8 text-red-600">
            Error: {error}
        </p>
        );
    }

    if (!venta) {
        return (
        <p className="p-8 text-gray-600">
            Venta no encontrada.
        </p>
        );
    }

    return (
        <div className="min-h-screen p-8 bg-gray-100 text-gray-800">
        <div className="max-w-3xl mx-auto bg-gray-50 shadow-lg rounded-lg p-8">

            <h1 className="text-3xl font-bold mb-6">
            Editar Venta #{venta.id_venta}
            </h1>

            {error && (
            <div className="mb-4 bg-red-100 text-red-700 p-3 rounded-lg">
                {error}
            </div>
            )}

            <form
            onSubmit={handleEditarVenta}
            className="space-y-5"
            >
            {/* Presupuesto */}
            <div>
                <label className="block font-semibold mb-2">
                Presupuesto
                </label>

                <select
                value={presupuestoSeleccionado}
                onChange={(e) =>
                    setPresupuestoSeleccionado(e.target.value)
                }
                className="w-full border border-gray-300 rounded-lg p-3 bg-white"
                required
                >
                <option value="">
                    Seleccionar presupuesto
                </option>

                {presupuestosDisponibles.map((p) => (
                    <option
                    key={p.id_presupuesto}
                    value={p.id_presupuesto}
                    >
                    Presupuesto #{p.id_presupuesto} -{" "}
                    {p.cliente?.razon_social || "Cliente"} - $
                    {Number(p.costo_total).toLocaleString("es-AR")}
                    </option>
                ))}
                </select>
            </div>

            {/* Datos del presupuesto */}
            {presupuestoActual && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-5 space-y-3">
                <h2 className="text-xl font-bold text-blue-800">
                    Datos del Presupuesto
                </h2>

                <p>
                    <strong>Cliente:</strong>{" "}
                    {presupuestoActual.cliente?.razon_social || "—"}
                </p>

                <p>
                    <strong>Fecha:</strong>{" "}
                    {presupuestoActual.fecha || "—"}
                </p>

                <p>
                    <strong>Detalle:</strong>{" "}
                    {presupuestoActual.detalle || "—"}
                </p>

                <p>
                    <strong>Estado:</strong>{" "}
                    {presupuestoActual.estado || "—"}
                </p>

                <div className="border-t border-blue-200 pt-3">
                    <strong className="text-lg">
                    Importe Total:
                    </strong>

                    <p className="text-2xl font-bold text-green-700">
                    $
                    {Number(
                        presupuestoActual.costo_total || 0
                    ).toLocaleString("es-AR")}
                    </p>
                </div>
                </div>
            )}

            {/* Fecha */}
            <div>
                <label className="block font-semibold mb-2">
                Fecha de Venta
                </label>

                <input
                type="date"
                value={fecha}
                onChange={(e) => setFecha(e.target.value)}
                className="w-full border border-gray-300 rounded-lg p-3"
                required
                />
            </div>

            {/* Botones */}
            <div className="flex justify-end gap-3 pt-4">
                <button
                type="button"
                className="bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600"
                onClick={() => router.push("/ventas")}
                >
                Cancelar
                </button>

                <button
                type="submit"
                disabled={guardando}
                className="bg-yellow-500 text-white px-4 py-2 rounded-lg hover:bg-yellow-600 disabled:bg-gray-400"
                >
                {guardando
                    ? "Guardando..."
                    : "Guardar Cambios"}
                </button>
            </div>
            </form>
        </div>
        </div>
    );
}
