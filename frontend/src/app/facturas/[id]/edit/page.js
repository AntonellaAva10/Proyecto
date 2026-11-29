
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { getFacturaById, editarFactura } from "@/lib/Factura";

export default function EditarFactura() {
    const { id } = useParams();
    const router = useRouter();

    const [factura, setFactura] = useState(null);
    const [estado, setEstado] = useState("pendiente");
    const [cargando, setCargando] = useState(true);
    const [guardando, setGuardando] = useState(false);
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
                setEstado(facturaEncontrada.estado);
            } catch (error) {
                console.error("Error al cargar factura:", error);
                setError("No se pudo cargar la factura.");
            } finally {
                setCargando(false);
            }
        };

        if (id) {
            cargarFactura();
        }
    }, [id]);

    const guardarCambios = async (e) => {
        e.preventDefault();

        try {
            setGuardando(true);
            setError("");

            const token = localStorage.getItem("token");

            if (!token) {
                setError("No se encontró el token de autenticación.");
                return;
            }

            await editarFactura(
                id,
                { estado },
                token
            );

            router.push(`/facturas/${id}/details`);
        } catch (error) {
            console.error("Error al actualizar factura:", error);
            setError("No se pudo actualizar el estado de la factura.");
        } finally {
            setGuardando(false);
        }
    };

    if (cargando) {
        return (
            <div className="p-8 text-center text-gray-600">
                Cargando factura...
            </div>
        );
    }

    if (!factura) {
        return (
            <div className="p-8">
                <p className="text-red-600">
                    {error || "No se encontró la factura."}
                </p>

                <button
                    onClick={() => router.push("/facturas")}
                    className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-white"
                >
                    Volver
                </button>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-100 p-4 md:p-8">
            <div className="mx-auto max-w-2xl">

                <div className="mb-6">
                    <h1 className="text-2xl font-bold text-gray-800">
                        Editar factura
                    </h1>

                    <p className="mt-1 text-sm text-gray-500">
                        Modificá el estado de la factura seleccionada.
                    </p>
                </div>

                <form
                    onSubmit={guardarCambios}
                    className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
                >
                    <div className="mb-6">
                        <p className="text-sm text-gray-500">
                            Número de factura
                        </p>

                        <p className="font-semibold text-gray-800">
                            {String(factura.id_factura).padStart(6, "0")}
                        </p>
                    </div>

                    <div className="mb-6">
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                            Estado de la factura
                        </label>

                        <select
                            value={estado}
                            onChange={(e) => setEstado(e.target.value)}
                            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-800 outline-none focus:border-blue-500"
                            required
                        >
                            <option value="pendiente">Pendiente</option>
                            <option value="pagada">Pagada</option>
                            <option value="anulada">Anulada</option>
                        </select>
                    </div>

                    {error && (
                        <p className="mb-4 text-sm text-red-600">
                            {error}
                        </p>
                    )}

                    <div className="flex flex-wrap justify-end gap-3">
                        <button
                            type="button"
                            onClick={() => router.push(`/facturas/${id}/details`)}
                            className="rounded-lg border border-gray-300 px-4 py-2 text-gray-700 hover:bg-gray-50"
                            disabled={guardando}
                        >
                            Cancelar
                        </button>

                        <button
                            type="submit"
                            disabled={guardando}
                            className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
                        >
                            {guardando ? "Guardando..." : "Guardar cambios"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
