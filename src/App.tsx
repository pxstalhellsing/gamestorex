import { useState, useEffect } from 'react'
import Navbar from './Componentes/Navbar'
import Filtradores from "./Componentes/Filtradores";
import Carrito from "./Componentes/Carrito";
import Favoritos from "./Componentes/Favoritos";
import ListaJuegos from "./Componentes/ListaJuegos";
import {
  obtenerVideojuegos,
  crearPedido,
  type VideojuegoAPI
} from "./services/api";


type Juego = {
  id: string;
  title: string;
  price: number;
  genre: string;
  platform: string;
  image: string;
  description?: string;
  stock: number;
  rating?: number;
};

type JuegoCarrito = Juego & {
  quantity: number;
};

type ImagenCatalogoLocal = {
  title: string;
  image: string;
  rating?: number;
};

const IMAGENES_POR_DEFECTO: Record<string, string> = {
  "elden ring": "https://vividgold.co.ke/cdn/shop/files/Elden-Ring.jpg?v=1722421620",
  "the legend of zelda: tears of the kingdom": "https://i5.walmartimages.com/asr/fe745024-4a88-4e92-8c0d-5cdd1a1326b5.4186558cbf30cf7ddaae40302ac5ce46.jpeg"
};

const IMAGEN_PLACEHOLDER =
  "https://placehold.co/300x420/1e293b/ffffff?text=GameStoreX";

async function cargarImagenesLocales(): Promise<Map<string, ImagenCatalogoLocal>> {
  try {
    const respuesta = await fetch("/games.json", {
      headers: { Accept: "application/json" }
    });

    if (!respuesta.ok) {
      return new Map();
    }

    const catalogo = await respuesta.json() as ImagenCatalogoLocal[];

    return new Map(
      catalogo
        .filter((item) => item.title && item.image)
        .map((item) => [item.title.trim().toLocaleLowerCase(), item] as const)
    );
  } catch (error) {
    console.warn("No se pudieron cargar las imágenes locales del catálogo:", error);
    return new Map();
  }
}

function adaptarVideojuegos(
  datos: VideojuegoAPI[],
  imagenesLocales: Map<string, ImagenCatalogoLocal>
): Juego[] {
  return datos.map((juego) => {
    const clave = juego.titulo.trim().toLocaleLowerCase();
    const informacionLocal = imagenesLocales.get(clave);

    return {
      id: juego.id,
      title: juego.titulo,
      price: Number(juego.precio),
      genre: juego.categoria_nombre || "Sin categoría",
      platform: juego.plataforma,
      image:
        informacionLocal?.image ||
        IMAGENES_POR_DEFECTO[clave] ||
        IMAGEN_PLACEHOLDER,
      description: juego.descripcion,
      stock: juego.stock,
      rating: informacionLocal?.rating
    };
  });
}





function App() {
  const [vista, setvista] = useState("catalogo");
  const [juegos, setJuegos] = useState<Juego[]>([]);
  const [carro, setcarro] = useState<JuegoCarrito[]>([]);
  const [genre, setGenre] = useState("");
  const [detalle, setDetalle] = useState<Juego | null>(null);
  const [error, setError] = useState("");
  const [favoritos, setfavoritos] = useState<Juego[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [platform, setPlatform] = useState("");
  const [loading, setLoading] = useState(true);
  const [clienteNombre, setClienteNombre] = useState("");
  const [clienteCorreo, setClienteCorreo] = useState("");
  const [procesandoCompra, setProcesandoCompra] = useState(false);
  const [imagenesLocales, setImagenesLocales] = useState<Map<string, ImagenCatalogoLocal>>(new Map());



useEffect(() => {
  let activo = true;

  const cargarJuegos = async () => {
    try {
      const imagenes = await cargarImagenesLocales();
      const datos = await obtenerVideojuegos();
      const juegosAdaptados = adaptarVideojuegos(datos, imagenes);

      if (activo) {
        setImagenesLocales(imagenes);
        setJuegos(juegosAdaptados);
      }

    } catch (error) {
      console.error("Error al conectar con Django:", error);

      if (activo) {
        setError("No se pudieron cargar los videojuegos desde el servidor.");
      }

    } finally {
      if (activo) {
        setLoading(false);
      }
    }
  };

  cargarJuegos();

  return () => {
    activo = false;
  };
}, []);


  const agregarAlCarrito = (juego: Juego) => {

    setcarro((actual) => {
      const existente = actual.find(
        (item) => item.id === juego.id
      );
  
      if (juego.stock <= 0) {
        return actual;
      }
  
      if (existente) {
  
        if (existente.quantity >= juego.stock) {
          return actual;
        }
  
        return actual.map((item) =>
          item.id === juego.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
  
      return [...actual, { ...juego, quantity: 1 }];
    });
  };

  const quitarDelCarrito = (id: string) => {
    setcarro((actual) =>
      actual
        .map((item) =>
          item.id === id
            ? { ...item, quantity: item.quantity - 1 }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  
  const alternarFavorito = (juego: Juego) => {

    setfavoritos((actual) => {
  
      const existe = actual.some(
        (favorito) => favorito.id === juego.id
      );
  
      if (existe) {
        return actual.filter(
          (favorito) => favorito.id !== juego.id
        );
      }
  
      return [...actual, juego];
    });
  };


  const verDetalle = (juego: Juego) => {
    setDetalle(juego);
  };
  
  

  const juegosFiltrados = juegos.filter((juego) => {
  
    const coincideBusqueda = juego.title
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
  
    const coincidePlataforma =
      platform === "" || juego.platform === platform;
  
    const coincideGenero =
      genre === "" || juego.genre === genre;
  
    return (
      coincideBusqueda &&
      coincidePlataforma &&
      coincideGenero
    );
  });

  
const finalizarCompra = async () => {
  if (carro.length === 0) return;

  if (!clienteNombre.trim() || !clienteCorreo.trim()) {
    window.alert("Ingresa tu nombre y correo electrónico.");
    return;
  }

  setProcesandoCompra(true);

  try {
    const pedido = await crearPedido({
      cliente_nombre: clienteNombre.trim(),
      cliente_correo: clienteCorreo.trim(),

      detalles: carro.map((item) => ({
        videojuego: item.id,
        cantidad: item.quantity,
      })),
    });

    // Consultar nuevamente el stock actualizado
    const datosActualizados = await obtenerVideojuegos();

    const juegosAdaptados = adaptarVideojuegos(
      datosActualizados,
      imagenesLocales
    );

    setJuegos(juegosAdaptados);
    setcarro([]);

    setClienteNombre("");
    setClienteCorreo("");

    window.alert(
      `¡Compra registrada correctamente!\nPedido: ${pedido.id}\nTotal: $${Number(pedido.total).toLocaleString("es-CL")}`
    );

  } catch (error) {
    console.error("Error al registrar pedido:", error);

    window.alert(
      error instanceof Error
        ? `No se pudo realizar la compra: ${error.message}`
        : "Ocurrió un error al procesar la compra."
    );

  } finally {
    setProcesandoCompra(false);
  }
};


return (
  <>
    {/* BARRA DE NAVEGACIÓN */}
    <Navbar
      setvista={setvista}
      cartCount={carro.reduce(
        (total, item) => total + item.quantity,
        0
      )}
      favCount={favoritos.length}
    />

    {/* CATÁLOGO */}
    {vista === "catalogo" && (

      <main className="mx-auto w-full max-w-[1600px] px-4 py-8 lg:px-8">

        {detalle ? (

          /* DETALLE DEL VIDEOJUEGO */
          <div className="mx-auto max-w-4xl rounded-xl border border-slate-700 bg-slate-800 p-6 text-white shadow-xl">

            <button
              onClick={() => setDetalle(null)}
              className="mb-6 rounded-lg bg-slate-700 px-4 py-2 font-medium text-white transition hover:bg-slate-600"
            >
              Volver al catálogo
            </button>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">

              <div className="flex items-center justify-center rounded-lg bg-slate-900 p-4">
                <img
                  src={detalle.image}
                  alt={detalle.title}
                  className="block h-72 w-56 max-w-full object-contain"
                />
              </div>

              <div className="flex flex-col">

                <h2 className="mb-4 text-2xl font-bold text-white">
                  {detalle.title}
                </h2>

                <p className="mb-3 text-sm text-slate-300">
                  <strong>Género:</strong> {detalle.genre}
                </p>

                <p className="mb-3 text-sm text-slate-300">
                  <strong>Plataforma:</strong> {detalle.platform}
                </p>

                <p className="mb-3 text-sm text-slate-300">
                  <strong>Stock:</strong> {detalle.stock}
                </p>

                <p className="mb-3 text-sm text-slate-300">
                  {detalle.description ||
                    "Este videojuego todavía no tiene descripción."}
                </p>

                <p className="mt-auto text-3xl font-bold text-green-400">
                  ${detalle.price.toLocaleString("es-CL")}
                </p>

                <button
                  onClick={() => agregarAlCarrito(detalle)}
                  disabled={detalle.stock === 0}
                  className="mt-6 rounded-lg bg-purple-600 px-4 py-3 font-semibold text-white transition hover:bg-purple-700 disabled:cursor-not-allowed disabled:bg-gray-600"
                >
                  {detalle.stock === 0
                    ? "Sin stock"
                    : "Agregar al carrito"}
                </button>

              </div>
            </div>
          </div>

        ) : (

          /* LISTADO DEL CATÁLOGO */
          <>
            <h1 className="mb-6 text-3xl font-bold">
              Catálogo de videojuegos
            </h1>

            <Filtradores
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
              platform={platform}
              setPlatform={setPlatform}
              genre={genre}
              setGenre={setGenre}
              platforms={[...new Set(juegos.map((juego) => juego.platform).filter(Boolean))].sort()}
              genres={[...new Set(juegos.map((juego) => juego.genre).filter(Boolean))].sort()}
            />

            {loading ? (

              <p>Cargando videojuegos...</p>

            ) : error ? (

              <p className="text-red-600">{error}</p>

            ) : juegosFiltrados.length === 0 ? (

              <p className="rounded-lg border border-slate-700 bg-slate-800 p-6 text-slate-300">No hay videojuegos que coincidan con los filtros seleccionados.</p>

            ) : (

              <ListaJuegos
                juegos={juegosFiltrados}
                agregarAlCarrito={agregarAlCarrito}
                alternarFavorito={alternarFavorito}
                favoritos={favoritos}
                verDetalle={verDetalle}
              />

            )}
          </>
        )}

      </main>
    )}

    {/* FAVORITOS */}
    {vista === "favoritos" && (

      <main className="mx-auto max-w-7xl p-6">

        <Favoritos
          favorites={favoritos}
          toggleFavorite={alternarFavorito}
        />

      </main>

    )}

    {/* CARRITO */}
    {vista === "carrito" && (

      <main className="mx-auto max-w-7xl p-6">

        <Carrito
          cart={carro}
          onFinalizarCompra={finalizarCompra}
          onQuitar={quitarDelCarrito}
          clienteNombre={clienteNombre}
          setClienteNombre={setClienteNombre}
          clienteCorreo={clienteCorreo}
          setClienteCorreo={setClienteCorreo}
          procesandoCompra={procesandoCompra}
        />

      </main>

    )}

  </>
);

}

export default App;
