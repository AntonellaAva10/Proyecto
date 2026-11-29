"use client";

import { useEffect, useState } from "react";
import { getFacturas, eliminarFactura } from "@/lib/Factura";
import { useRouter } from "next/navigation";

export default function ListadoFacturas() {
    const [facturas, setFacturas] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const router = useRouter();

    
    useEffect(() => {
        const token = localStorage.getItem("token");

        if (!token) {
            setError("No se encontró token de autenticación");
            setLoading(false);
            return;
        }

        getFacturas(token)
            .then(setFacturas)
            .catch((err) => setError(err.message))
            .finally(() => setLoading(false));
    }, []);

   
    const handleEliminar = async (id) => {
        if (!confirm("¿Seguro que querés eliminar esta factura?")) {
            return;
        }

        try {
            const token = localStorage.getItem("token");

            await eliminarFactura(id, token);

            setFacturas((prev) =>
                prev.filter((factura) => factura.id_factura !== id)
            );

        } catch (err) {
            alert("Error al eliminar la factura: " + err.message);
        }
    };

    if (loading) {
        return <p className="p-6">Cargando facturas...</p>;
    }

    
    if (error) {
        return (
            <p className="p-6 text-red-600">
                Error: {error}
            </p>
        );
    }

    
    return (
        <div className="min-h-screen p-8 bg-gray-100 text-gray-800">

            <div className="flex items-center justify-between mb-6">

                <h1 className="text-3xl font-bold">
                    Listado de Facturas
                </h1>

                <button
                    className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600"
                    onClick={() => router.push("/facturas/create")}
                >
                    + Crear Factura
                </button>

            </div>

            <div className="overflow-x-auto shadow-lg rounded-lg bg-gray-50">

                <table className="min-w-full border border-gray-200 divide-y divide-gray-200">

                    <thead className="bg-gray-200">

                        <tr>
                            {[
                                "ID",
                                "Venta",
                                "Cliente",
                                "Servicio",
                                "Fecha",
                                "Estado",
                                "Creación",
                                "Acciones",
                            ].map((titulo) => (
                                <th
                                    key={titulo}
                                    className="px-4 py-2 text-left text-sm font-semibold text-gray-800"
                                >
                                    {titulo}
                                </th>
                            ))}
                        </tr>

                    </thead>

                    <tbody className="divide-y divide-gray-200">

                        {facturas.map((factura) => (

                            <tr
                                key={factura.id_factura}
                                className="hover:bg-gray-300/20"
                            >

                                <td className="px-4 py-2">
                                    {factura.id_factura}
                                </td>

                                <td className="px-4 py-2">
                                    #{factura.venta_id}
                                </td>

                                <td className="px-4 py-2">
                                    {factura.venta?.presupuesto?.cliente?.razon_social || "—"}
                                </td>

                                <td className="px-4 py-2">
                                    #{factura.servicio_id}
                                </td>

                                <td className="px-4 py-2">
                                    {factura.fecha}
                                </td>

                                <td className="px-4 py-2">
                                    {factura.estado}
                                </td>

                                <td className="px-4 py-2">
                                    {factura.fecha_creacion}
                                </td>

                                <td className="px-4 py-2">

                                    <div className="flex space-x-2">

                                        <button
                                            className="bg-blue-500 text-white px-3 py-1 rounded-lg hover:bg-blue-600"
                                            onClick={() =>
                                                router.push(
                                                    `/facturas/${factura.id_factura}/details`
                                                )
                                            }
                                        >
                                            Detalles
                                        </button>

                                        <button
                                            className="bg-yellow-500 text-white px-3 py-1 rounded-lg hover:bg-yellow-600"
                                            onClick={() =>
                                                router.push(
                                                    `/facturas/${factura.id_factura}/edit`
                                                )
                                            }
                                        >
                                            Editar
                                        </button>

                                        <button
                                            className="bg-red-600 text-white px-3 py-1 rounded-lg hover:bg-red-700"
                                            onClick={() =>
                                                handleEliminar(factura.id_factura)
                                            }
                                        >
                                            Eliminar
                                        </button>

                                    </div>

                                </td>

                            </tr>

                        ))}

                        {facturas.length === 0 && (

                            <tr>
                                <td
                                    colSpan={8}
                                    className="text-center p-4 text-gray-500"
                                >
                                    No hay facturas cargadas aún.
                                </td>
                            </tr>

                        )}

                    </tbody>

                </table>

            </div>

        </div>
    );
}