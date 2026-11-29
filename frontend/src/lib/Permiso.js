const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export async function obtenerPermisos(token) {
    const res = await fetch(`${API_URL}/permisos`, {
        headers: { Authorization: `Bearer ${token}` },
    });
    if (res.status === 401) throw new Error("NO_AUTORIZADO");
    if (!res.ok) throw new Error(`Error ${res.status} al cargar permisos`);
    return res.json();
}