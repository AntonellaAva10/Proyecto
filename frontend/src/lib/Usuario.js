const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

export async function login(emailOrUsER, password) {
  try {
    const res = await fetch(`${API_URL}/usuario/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ usuario: emailOrUsER, password }),
    });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(`Error ${res.status}: ${text}`);
    }

    const data = await res.json();

    return data;
  } catch (error) {
    console.error("Error en login:", error);
    throw error;
  }
}

export async function updateUsuarios(token, id, datos) {
  try {
    const res = await fetch(`${API_URL}/usuarios/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(datos),
    });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(`Error ${res.status}: ${text}`);
    }

    const data = await res.json();

    return data;
  } catch (error) {
    console.error("Error al actualizar usuario:", error);
    throw error;
  }
}

export async function register(nombre, email) {
  const res = await fetch(`${API_URL}/usuario/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ nombre, email }),
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.mensaje || `Error ${res.status}`);
  }

  return data;
}

export async function getUsuarios(token) {
  const res = await fetch(`${API_URL}/usuarios`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function eliminarUsuario(token, id) {
  const res = await fetch(`${API_URL}/usuarios/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function completarRegistro(token, datos) {
  const res = await fetch(
    `${API_URL}/usuario/completar-registro/${encodeURIComponent(token)}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(datos),
    }
  );

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.mensaje || `Error ${res.status}`);
  }

  return data;
}

