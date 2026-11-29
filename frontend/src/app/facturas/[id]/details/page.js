
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { getFacturaById } from "@/lib/Factura";

export default function DetalleFactura() {
    const { id } = useParams();
    const router = useRouter();

    const [factura, setFactura] = useState(null);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const cargarFactura = async () => {
            try {
                const token = localStorage.getItem("token");

                if (!token) {
                    setError("No se encontró el token de autenticación.");
                    return;
                }

                const resultado = await getFacturaById(id, token);
                const facturaEncontrada = resultado.factura || resultado;

                setFactura(facturaEncontrada);
            } catch (error) {
                console.error("Error al cargar factura:", error);
                setError("No se pudo cargar la factura.");
            } finally {
                setCargando(false);
            }
        };

        if (id) cargarFactura();
    }, [id]);

    const formatoFecha = (fecha) => {
        if (!fecha) return "-";

        return new Date(`${fecha}T00:00:00`).toLocaleDateString("es-AR");
    };

    const formatoImporte = (importe) => {
        return Number(importe || 0).toLocaleString("es-AR", {
            style: "currency",
            currency: "ARS",
        });
    };

    if (cargando) {
        return (
            <div className="p-8 text-center text-gray-600">
                Cargando factura...
            </div>
        );
    }

    if (error || !factura) {
        return (
            <div className="p-8">
                <p className="text-red-600">
                    {error || "No se encontró la factura."}
                </p>

                <button
                    onClick={() => router.push("/facturas")}
                    className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-white"
                >
                    Volver a facturas
                </button>
            </div>
        );
    }

    const venta = factura.venta;
    const servicio = factura.servicio;

    const presupuestoVenta = venta?.presupuesto;
    const presupuestoServicio = servicio?.presupuesto;

    const cliente =
        presupuestoVenta?.cliente ||
        presupuestoServicio?.cliente;

    const clienteId =
        presupuestoVenta?.cliente_id ||
        presupuestoServicio?.cliente_id;

    const mismoPresupuesto =
        presupuestoVenta &&
        presupuestoServicio &&
        String(presupuestoVenta.id_presupuesto) ===
            String(presupuestoServicio.id_presupuesto);

    const importeVenta = Number(presupuestoVenta?.costo_total || 0);
    const importeServicio = Number(presupuestoServicio?.costo_total || 0);

    const total = mismoPresupuesto
        ? importeVenta
        : importeVenta + importeServicio;

    const imprimirFactura = () => {
        window.print();
    };

    return (
        <div className="min-h-screen bg-gray-100 p-4 md:p-8">

            {/* Botones de navegación y acciones */}
            <div className="no-print mx-auto mb-6 flex max-w-4xl flex-wrap justify-between gap-3">
                <button
                    onClick={() => router.push("/facturas")}
                    className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-gray-700 hover:bg-gray-50"
                >
                    Volver
                </button>

                <div className="flex flex-wrap gap-3">
                    <button
                        onClick={() => router.push(`/facturas/${id}/edit`)}
                        className="rounded-lg border border-blue-600 px-4 py-2 text-blue-600 hover:bg-blue-50"
                    >
                        Editar estado
                    </button>

                    <button
                        onClick={imprimirFactura}
                        className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
                    >
                        Imprimir / Guardar PDF
                    </button>
                </div>
            </div>

            {/* Documento de factura */}
            <div className="invoice-sheet mx-auto max-w-4xl rounded-xl border border-gray-200 bg-white p-6 shadow-sm md:p-10">

                {/* Encabezado */}
                <header className="flex flex-wrap justify-between gap-6 border-b-2 border-gray-800 pb-6">
                    <div>
                        <h1 className="text-3xl font-bold tracking-wide text-gray-900">
                            FACTURA
                        </h1>

                        <p className="mt-3 text-sm text-gray-600">
                            Documento interno de gestión
                        </p>
                    </div>

                    <div className="text-left md:text-right">
                        <p className="text-sm text-gray-500">
                            Número de factura
                        </p>

                        <p className="text-xl font-bold text-gray-900">
                            {String(factura.id_factura).padStart(6, "0")}
                        </p>

                        <p className="mt-3 text-sm text-gray-500">
                            Fecha de emisión
                        </p>

                        <p className="font-semibold text-gray-800">
                            {formatoFecha(factura.fecha)}
                        </p>
                    </div>
                </header>

                {/* Datos del cliente */}
                <section className="border-b border-gray-300 py-6">
                    <h2 className="mb-4 text-sm font-bold uppercase tracking-wide text-gray-700">
                        Datos del cliente
                    </h2>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                            <p className="text-xs text-gray-500">
                                Razón social
                            </p>
                            <p className="font-semibold text-gray-900">
                                {cliente?.razon_social || "No disponible"}
                            </p>
                        </div>

                        <div>
                            <p className="text-xs text-gray-500">
                                Número de cliente
                            </p>
                            <p className="font-medium text-gray-800">
                                {clienteId || "-"}
                            </p>
                        </div>

                        <div>
                            <p className="text-xs text-gray-500">
                                Dirección
                            </p>
                            <p className="font-medium text-gray-800">
                                {cliente?.direccion || "-"}
                            </p>
                        </div>

                        <div>
                            <p className="text-xs text-gray-500">
                                Contacto
                            </p>
                            <p className="font-medium text-gray-800">
                                {cliente?.contacto || "-"}
                            </p>
                        </div>
                    </div>
                </section>

                {/* Detalle */}
                <section className="py-6">
                    <h2 className="mb-4 text-sm font-bold uppercase tracking-wide text-gray-700">
                        Detalle de operaciones
                    </h2>

                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[500px] text-left text-sm">
                            <thead>
                                <tr className="border-b-2 border-gray-800 text-gray-700">
                                    <th className="px-3 py-3">Concepto</th>
                                    <th className="px-3 py-3">Descripción</th>
                                    <th className="px-3 py-3 text-right">
                                        Importe
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="text-gray-800">
                                {venta && (
                                    <tr className="border-b border-gray-200">
                                        <td className="px-3 py-4 font-medium">
                                            Venta de repuestos
                                        </td>

                                        <td className="px-3 py-4">
                                            {presupuestoVenta?.detalle ||
                                                `Venta N.º ${venta.id_venta}`}
                                        </td>

                                        <td className="px-3 py-4 text-right">
                                            {formatoImporte(importeVenta)}
                                        </td>
                                    </tr>
                                )}

                                {servicio && (
                                    <tr className="border-b border-gray-200">
                                        <td className="px-3 py-4 font-medium">
                                            Servicio de mantenimiento
                                        </td>

                                        <td className="px-3 py-4">
                                            {presupuestoServicio?.detalle ||
                                                `Servicio N.º ${servicio.id_servicio}`}
                                        </td>

                                        <td className="px-3 py-4 text-right">
                                            {mismoPresupuesto
                                                ? "Incluido en presupuesto compartido"
                                                : formatoImporte(importeServicio)}
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </section>

                {/* Total */}
                <section className="flex justify-end border-t-2 border-gray-800 pt-6">
                    <div className="w-full max-w-sm">
                        <div className="flex justify-between gap-4 py-3">
                            <span className="text-lg font-bold text-gray-900">
                                TOTAL
                            </span>

                            <span className="text-xl font-bold text-gray-900">
                                {formatoImporte(total)}
                            </span>
                        </div>
                    </div>
                </section>

                {/* Estado */}
                <section className="mt-6 border-t border-gray-300 pt-4">
                    <p className="text-sm text-gray-600">
                        Estado de la factura:{" "}
                        <span className="font-bold uppercase text-gray-900">
                            {factura.estado}
                        </span>
                    </p>
                </section>

                {/* Pie */}
                <footer className="mt-12 border-t border-gray-300 pt-5 text-center">
                    <p className="text-sm font-medium text-gray-700">
                        Gracias por confiar en nuestros servicios.
                    </p>

                    <p className="mt-2 text-xs text-gray-500">
                        Documento interno de gestión. No constituye comprobante fiscal.
                    </p>
                </footer>
            </div>

            {/* Estilos exclusivos de impresión */}
            <style jsx global>{`
                @page {
                    size: A4;
                    margin: 15mm;
                }

                @media print {
                    html,
                    body {
                        background: white !important;
                        margin: 0 !important;
                        padding: 0 !important;
                    }

                    body * {
                        visibility: hidden;
                    }

                    .invoice-sheet,
                    .invoice-sheet * {
                        visibility: visible;
                    }

                    .invoice-sheet {
                        position: absolute;
                        left: 0;
                        top: 0;
                        width: 100%;
                        max-width: none !important;
                        margin: 0 !important;
                        padding: 0 !important;
                        border: none !important;
                        border-radius: 0 !important;
                        box-shadow: none !important;
                        background: white !important;
                    }

                    .no-print {
                        display: none !important;
                    }

                    table {
                        width: 100% !important;
                    }

                    tr,
                    section,
                    header,
                    footer {
                        break-inside: avoid;
                    }

                    * {
                        print-color-adjust: exact;
                        -webkit-print-color-adjust: exact;
                    }
                }
            `}</style>
        </div>
    );
}
