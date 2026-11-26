const API_URL = "http://127.0.0.1:8000/api";

export interface VideojuegoAPI {
  id: string;
  titulo: string;
  descripcion: string;
  precio: string;
  stock: number;
  plataforma: string;
  categoria: string;
  categoria_nombre: string;
}

export async function obtenerVideojuegos(): Promise<VideojuegoAPI[]> {
  const respuesta = await fetch(`${API_URL}/videojuegos/`);

  if (!respuesta.ok) {
    throw new Error(`Error HTTP: ${respuesta.status}`);
  }

  return await respuesta.json();
}


interface DatosPedido {
  cliente_nombre: string;
  cliente_correo: string;
  detalles: {
    videojuego: string;
    cantidad: number;
  }[];
}

export async function crearPedido(datos: DatosPedido) {
  const respuesta = await fetch(`${API_URL}/pedidos/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(datos),
  });

  const resultado = await respuesta.json();

  if (!respuesta.ok) {
    throw new Error(JSON.stringify(resultado));
  }

  return resultado;
}
