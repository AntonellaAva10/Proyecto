const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";


export async function getFacturas(token) {
    const res = await fetch(`${API_URL}/facturas`, {
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
        },
    });

    if (!res.ok) {
        throw new Error(await res.text());
    }

    return res.json();
}

export async function getFacturaById(id, token) {
    const res = await fetch(`${API_URL}/facturas/${id}`, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });

    if (!res.ok) {
        throw new Error(await res.text());
    }

    return res.json();
}

export async function createFactura(data, token) {
    const res = await fetch(`${API_URL}/facturas`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(data),
    });

    if (!res.ok) {
        throw new Error(await res.text());
    }

    return res.json();
}

export async function editarFactura(id, data, token) {
    const res = await fetch(`${API_URL}/facturas/${id}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(data),
    });

    if (!res.ok) {
        throw new Error(await res.text());
    }

    return res.json();
}

export async function eliminarFactura(id, token) {
    const res = await fetch(`${API_URL}/facturas/${id}`, {
        method: "DELETE",
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });

    if (!res.ok) {
        throw new Error(await res.text());
    }

    return true;
}