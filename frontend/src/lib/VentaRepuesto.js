const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

// Obtener todas las ventas
export async function getVentas(token) {
    const res = await fetch(`${API_URL}/ventas`, {
        headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        },
    });

    if (!res.ok) throw new Error(await res.text());
    return res.json();
    }

    // Obtener una venta por ID
    export async function getVentaById(id, token) {
    const res = await fetch(`${API_URL}/ventas/${id}`, {
        headers: {
        Authorization: `Bearer ${token}`,
        },
    });

    if (!res.ok) throw new Error(await res.text());
    return res.json();
    }

    // Crear una venta
    export async function createVenta(data, token) {
    const res = await fetch(`${API_URL}/ventas`, {
        method: "POST",
        headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(data),
    });

    if (!res.ok) throw new Error(await res.text());
    return res.json();
    }

    // Editar una venta
    export async function editarVenta(id, data, token) {
    const res = await fetch(`${API_URL}/ventas/${id}`, {
        method: "PUT",
        headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(data),
    });

    if (!res.ok) throw new Error(await res.text());
    return res.json();
    }

    // Eliminar una venta
    export async function eliminarVenta(id, token) {
    const res = await fetch(`${API_URL}/ventas/${id}`, {
        method: "DELETE",
        headers: {
        Authorization: `Bearer ${token}`,
        },
    });

    if (!res.ok) throw new Error(await res.text());
    return true;
}
