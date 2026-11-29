
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { getVentas } from "@/lib/VentaRepuesto";
import { getServicios } from "@/lib/Servicio";
import { createFactura } from "@/lib/Factura";

export default function CreateFactura() {
    const router = useRouter();

    const [ventas, setVentas] = useState([]);
    const [servicios, setServicios] = useState([]);

    const [ventaId, setVentaId] = useState("");
    const [servicioId, setServicioId] = useState("");

    const [fecha, setFecha] = useState(
        new Date().toISOString().split("T")[0]
    );

    const [loading, setLoading] = useState(true);
    const [guardando, setGuardando] = useState(false);
    const [error, setError] = useState("");

    // Obtener ventas y servicios
    useEffect(() => {
        const cargarDatos = async () => {
            try {
                const token = localStorage.getItem("token");

                if (!token) {
                    router.push("/login");
                    return;
                }

                const [ventasData, serviciosData] = await Promise.all([
                    getVentas(token),
                    getServicios(token),
                ]);

                setVentas(ventasData);
                setServicios(serviciosData);

            } catch (error) {
                console.error("Error al cargar datos:", error);
                setError("No se pudieron cargar las ventas y los servicios.");
            } finally {
                setLoading(false);
            }
        };

        cargarDatos();
    }, [router]);

    // Obtener registros seleccionados
    const ventaSeleccionada = ventas.find(
        (v) => String(v.id_venta) === ventaId
    );

    const servicioSeleccionado = servicios.find(
        (s) => String(s.id_servicio) === servicioId
    );

    // Obtener clientes
    const clienteVenta = ventaSeleccionada?.presupuesto?.cliente_id;

    const clienteServicio = servicioSeleccionado?.presupuesto?.cliente_id;

    // Validar que ambos conceptos pertenezcan al mismo cliente
    const clientesDiferentes =
        ventaSeleccionada &&
        servicioSeleccionado &&
        Number(clienteVenta) !== Number(clienteServicio);

    // Obtener importes
    const importeVenta = Number(
        ventaSeleccionada?.presupuesto?.costo_total || 0
    );

    const importeServicio = Number(
        servicioSeleccionado?.presupuesto?.costo_total || 0
    );

    const total = importeVenta + importeServicio;

    // Crear factura
    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setError("");

            if (!ventaId && !servicioId) {
                setError("Seleccioná una venta, un servicio o ambos.");
                return;
            }

            if (clientesDiferentes) {
                setError("La venta y el servicio deben pertenecer al mismo cliente.");
                return;
            }

            setGuardando(true);

            const token = localStorage.getItem("token");

            await createFactura(
                {
                    venta_id: ventaId || null,
                    servicio_id: servicioId || null,
                    fecha,
                    estado: "pendiente",
                },
                token
            );

            router.push("/facturas");

        } catch (error) {
            console.error("Error al crear factura:", error);
            setError("No se pudo crear la factura. Revisá los datos e intentá nuevamente.");
        } finally {
            setGuardando(false);
        }
    };

    if (loading) {
        return <p className="p-6">Cargando datos...</p>;
    }

    return (
        <div className="p-6 max-w-3xl mx-auto">

            <h1 className="text-2xl font-bold mb-6">
                Generar factura
            </h1>

            <form onSubmit={handleSubmit} className="space-y-5">

                {/* Fecha */}
                <div>
                    <label className="block font-medium mb-2">
                        Fecha de emisión
                    </label>

                    <input
                        type="date"
                        value={fecha}
                        onChange={(e) => setFecha(e.target.value)}
                        className="border rounded-lg p-2 w-full"
                    />
                </div>

                {/* Venta de repuestos */}
                <div>
                    <label className="block font-medium mb-2">
                        Venta de repuestos
                    </label>

                    <select
                        value={ventaId}
                        onChange={(e) => setVentaId(e.target.value)}
                        className="border rounded-lg p-2 w-full"
                    >
                        <option value="">Sin venta de repuestos</option>

                        {ventas.map((venta) => (
                            <option
                                key={venta.id_venta}
                                value={venta.id_venta}
                            >
                                Venta #{venta.id_venta} - Presupuesto #
                                {venta.presupuesto?.id_presupuesto}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Servicio */}
                <div>
                    <label className="block font-medium mb-2">
                        Servicio de mantenimiento
                    </label>

                    <select
                        value={servicioId}
                        onChange={(e) => setServicioId(e.target.value)}
                        className="border rounded-lg p-2 w-full"
                    >
                        <option value="">Sin servicio</option>

                        {servicios.map((servicio) => (
                            <option
                                key={servicio.id_servicio}
                                value={servicio.id_servicio}
                            >
                                Servicio #{servicio.id_servicio} - Presupuesto #
                                {servicio.presupuesto?.id_presupuesto}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Cliente */}
                {(ventaSeleccionada || servicioSeleccionado) && (
                    <div className="bg-gray-100 p-4 rounded-lg">
                        <h2 className="font-semibold mb-2">
                            Cliente
                        </h2>

                        <p>
                            {ventaSeleccionada?.presupuesto?.cliente?.razon_social ||
                             servicioSeleccionado?.presupuesto?.cliente?.razon_social ||
                             "Cliente no disponible"}
                        </p>
                    </div>
                )}

                {/* Importes */}
                <div className="border rounded-lg p-4 space-y-3">

                    <h2 className="font-semibold">
                        Resumen de factura
                    </h2>

                    <div className="flex justify-between">
                        <span>Venta de repuestos:</span>
                        <span>${importeVenta.toFixed(2)}</span>
                    </div>

                    <div className="flex justify-between">
                        <span>Servicio:</span>
                        <span>${importeServicio.toFixed(2)}</span>
                    </div>

                    <hr />

                    <div className="flex justify-between font-bold text-lg">
                        <span>Total:</span>
                        <span>${total.toFixed(2)}</span>
                    </div>

                </div>

                {/* Errores */}
                {error && (
                    <p className="text-red-600">
                        {error}
                    </p>
                )}

                {/* Botones */}
                <div className="flex gap-3">

                    <button
                        type="button"
                        onClick={() => router.push("/facturas")}
                        className="bg-gray-300 px-4 py-2 rounded-lg"
                    >
                        Cancelar
                    </button>

                    <button
                        type="submit"
                        disabled={guardando || clientesDiferentes}
                        className="bg-blue-600 text-white px-4 py-2 rounded-lg disabled:opacity-50"
                    >
                        {guardando ? "Guardando..." : "Crear factura"}
                    </button>

                </div>

            </form>
        </div>
    );
}
