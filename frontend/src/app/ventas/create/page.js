
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { getPresupuestos } from "@/lib/Presupuesto";
import { getVentas, createVenta } from "@/lib/VentaRepuesto";

export default function CrearVenta() {
    const [presupuestos, setPresupuestos] = useState([]);
    const [ventas, setVentas] = useState([]);

    const [presupuestoSeleccionado, setPresupuestoSeleccionado] = useState("");
    const [fecha, setFecha] = useState("");

    const [loading, setLoading] = useState(true);
    const [guardando, setGuardando] = useState(false);
    const [error, setError] = useState("");

    const router = useRouter();

    // Obtener fecha actual
    const obtenerFechaActual = () => {
        const hoy = new Date();
        const offset = hoy.getTimezoneOffset();

        return new Date(hoy.getTime() - offset * 60000)
            .toISOString()
            .split("T")[0];
    };

    // Cargar presupuestos y ventas
    useEffect(() => {
        const token = localStorage.getItem("token");

        if (!token) {
            setError("No se encontró token de autenticación");
            setLoading(false);
            return;
        }

        setFecha(obtenerFechaActual());

        Promise.all([
            getPresupuestos(token),
            getVentas(token),
        ])
            .then(([dataPresupuestos, dataVentas]) => {
                setPresupuestos(dataPresupuestos);
                setVentas(dataVentas);
                setLoading(false);
            })
            .catch((err) => {
                console.error("Error al cargar los datos:", err);
                setError(err.message || "Error al cargar los presupuestos");
                setLoading(false);
            });
    }, []);

    // Presupuesto seleccionado
    const presupuesto = presupuestos.find(
        (p) =>
            Number(p.id_presupuesto) === Number(presupuestoSeleccionado)
    );

    // Presupuestos que ya tienen una venta activa
    const presupuestosVendidos = ventas
        .filter((v) => Number(v.activo) === 0)
        .map((v) => Number(v.presupuesto_id));

    // Presupuestos disponibles:
    // Activos, pendientes y sin una venta registrada
    const presupuestosDisponibles = presupuestos.filter(
        (p) =>
            Number(p.activo) === 0 &&
            String(p.estado).trim().toLowerCase() === "pendiente" &&
            !presupuestosVendidos.includes(Number(p.id_presupuesto))
    );

    // Registrar venta
    const handleCrearVenta = async (e) => {
        e.preventDefault();
        setError("");

        if (!presupuestoSeleccionado) {
            setError("Debés seleccionar un presupuesto pendiente");
            return;
        }

        if (!fecha) {
            setError("Debés ingresar la fecha de venta");
            return;
        }

        const token = localStorage.getItem("token");

        if (!token) {
            setError("No se encontró token de autenticación");
            return;
        }

        try {
            setGuardando(true);

            const data = {
                presupuesto_id: Number(presupuestoSeleccionado),
                fecha,
            };

            await createVenta(data, token);

            alert("Venta registrada correctamente");
            router.push("/ventas");

        } catch (err) {
            console.error("Error al registrar venta:", err);
            setError(err.message || "Error al registrar la venta");
            setGuardando(false);
        }
    };

    // Cargando
    if (loading) {
        return (
            <p className="p-8 text-gray-800">
                Cargando presupuestos...
            </p>
        );
    }

    return (
        <div className="min-h-screen p-8 bg-gray-100 text-gray-800">
            <div className="max-w-3xl mx-auto bg-gray-50 shadow-lg rounded-lg p-8">

                <h1 className="text-3xl font-bold mb-6">
                    Registrar Venta de Repuesto
                </h1>

                {error && (
                    <div className="mb-4 bg-red-100 text-red-700 p-3 rounded-lg">
                        {error}
                    </div>
                )}

                <form onSubmit={handleCrearVenta} className="space-y-5">

                    {/* Seleccionar presupuesto */}
                    <div>
                        <label className="block font-semibold mb-2">
                            Presupuesto pendiente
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

                        {presupuestosDisponibles.length === 0 && (
                            <p className="text-sm text-gray-500 mt-2">
                                No hay presupuestos pendientes disponibles para registrar ventas.
                            </p>
                        )}
                    </div>

                    {/* Datos del presupuesto seleccionado */}
                    {presupuesto && (
                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-5 space-y-3">

                            <h2 className="text-xl font-bold text-blue-800">
                                Datos del Presupuesto
                            </h2>

                            <div>
                                <span className="font-semibold">
                                    N.º Presupuesto:
                                </span>{" "}
                                {presupuesto.id_presupuesto}
                            </div>

                            <div>
                                <span className="font-semibold">
                                    Cliente:
                                </span>{" "}
                                {presupuesto.cliente?.razon_social || "—"}
                            </div>

                            <div>
                                <span className="font-semibold">
                                    Fecha del presupuesto:
                                </span>{" "}
                                {presupuesto.fecha || "—"}
                            </div>

                            <div>
                                <span className="font-semibold">
                                    Detalle:
                                </span>{" "}
                                {presupuesto.detalle || "—"}
                            </div>

                            <div>
                                <span className="font-semibold">
                                    Estado:
                                </span>{" "}
                                {presupuesto.estado}
                            </div>

                            <div className="border-t border-blue-200 pt-3">
                                <span className="font-semibold text-lg">
                                    Importe total:
                                </span>

                                <span className="text-xl font-bold text-green-700 ml-2">
                                    $
                                    {Number(
                                        presupuesto.costo_total || 0
                                    ).toLocaleString("es-AR")}
                                </span>
                            </div>
                        </div>
                    )}

                    {/* Fecha de venta */}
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
                            disabled={guardando}
                        >
                            Cancelar
                        </button>

                        <button
                            type="submit"
                            disabled={guardando || !presupuestoSeleccionado}
                            className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 disabled:bg-gray-400"
                        >
                            {guardando ? "Registrando..." : "Registrar Venta"}
                        </button>

                    </div>

                </form>
            </div>
        </div>
    );
}
