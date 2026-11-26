const API_URL = (
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/api"
).replace(/\/+$/, "");

export interface VideojuegoAPI {
  id: string;
  titulo: string;
  descripcion: string;
  precio: string | number;
  stock: number;
  plataforma: string;
  categoria: string;
  categoria_nombre?: string;
}

export interface DatosPedido {
  cliente_nombre: string;
  cliente_correo: string;
  detalles: {
    videojuego: string;
    cantidad: number;
  }[];
}

export interface PedidoAPI {
  id: string;
  cliente_nombre: string;
  cliente_correo: string;
  fecha_pedido: string;
  estado: string;
  total: string | number;
  detalles: unknown[];
}

async function leerRespuesta(respuesta: Response): Promise<unknown> {
  const texto = await respuesta.text();
  if (!texto) return null;

  try {
    return JSON.parse(texto) as unknown;
  } catch {
    return texto;
  }
}

function mensajeError(datos: unknown): string {
  if (typeof datos === "string") return datos;

  if (Array.isArray(datos)) {
    return datos.map(mensajeError).filter(Boolean).join("; ");
  }

  if (datos && typeof datos === "object") {
    return Object.entries(datos as Record<string, unknown>)
      .map(([campo, valor]) => `${campo}: ${mensajeError(valor)}`)
      .filter((parte) => !parte.endsWith(": "))
      .join(" | ");
  }

  return datos == null ? "" : String(datos);
}

export async function obtenerVideojuegos(): Promise<VideojuegoAPI[]> {
  const respuesta = await fetch(`${API_URL}/videojuegos/`, {
    headers: { Accept: "application/json" },
  });
  const resultado = await leerRespuesta(respuesta);

  if (!respuesta.ok) {
    throw new Error(mensajeError(resultado) || `Error HTTP ${respuesta.status}`);
  }

  if (!Array.isArray(resultado)) {
    throw new Error("La API no devolvió una lista de videojuegos.");
  }

  return resultado as VideojuegoAPI[];
}

export async function crearPedido(datos: DatosPedido): Promise<PedidoAPI> {
  const respuesta = await fetch(`${API_URL}/pedidos/`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(datos),
  });
  const resultado = await leerRespuesta(respuesta);

  if (!respuesta.ok) {
    throw new Error(mensajeError(resultado) || `Error HTTP ${respuesta.status}`);
  }

  if (!resultado || typeof resultado !== "object" || !("id" in resultado)) {
    throw new Error("La API devolvió una respuesta inesperada al crear el pedido.");
  }

  return resultado as PedidoAPI;
}
