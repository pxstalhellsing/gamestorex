// Compatibilidad con imports antiguos: el servicio oficial ahora está en api.ts.
export {
  obtenerVideojuegos,
  crearPedido
} from "./api";

export type {
  VideojuegoAPI,
  DatosPedido,
  PedidoAPI
} from "./api";
