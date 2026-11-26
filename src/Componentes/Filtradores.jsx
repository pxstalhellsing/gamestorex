/**
 * @typedef {Object} FiltradoresProps
 * @property {string} searchTerm
 * @property {(value: string) => void} setSearchTerm
 * @property {string} platform
 * @property {(value: string) => void} setPlatform
 * @property {string} genre
 * @property {(value: string) => void} setGenre
 * @property {string[]} [platforms]
 * @property {string[]} [genres]
 */

/** @param {FiltradoresProps} props */
const Filtradores = ({
  searchTerm,
  setSearchTerm,
  platform,
  setPlatform,
  genre,
  setGenre,
  platforms = [],
  genres = []
}) => {
  return (
    <div className="mb-6 flex flex-col gap-4 rounded-lg border border-slate-700 bg-slate-800 p-4 shadow-sm">
      <div className="grid w-full grid-cols-1 gap-3 md:grid-cols-4">
        <div className="w-full">
          <label htmlFor="buscar-juego" className="sr-only">Buscar videojuego</label>
          <input
            id="buscar-juego"
            type="text"
            placeholder="Buscar por nombre de juego..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            className="w-full rounded border border-gray-300 p-2 text-gray-900 focus:border-blue-500 focus:outline-none"
          />
        </div>

        <div className="w-full">
          <label htmlFor="filtro-plataforma" className="sr-only">Filtrar por plataforma</label>
          <select
            id="filtro-plataforma"
            value={platform}
            onChange={(event) => setPlatform(event.target.value)}
            className="w-full rounded border border-gray-300 bg-white p-2 text-gray-900 focus:border-blue-500 focus:outline-none"
          >
            <option value="">Todas las plataformas</option>
            {platforms.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </div>

        <div className="w-full">
          <label htmlFor="filtro-genero" className="sr-only">Filtrar por categoría</label>
          <select
            id="filtro-genero"
            value={genre}
            onChange={(event) => setGenre(event.target.value)}
            className="w-full rounded border border-gray-300 bg-white p-2 text-gray-900"
          >
            <option value="">Todas las categorías</option>
            {genres.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </div>

        <div className="w-full">
          <button
            type="button"
            className="rounded bg-gray-700 px-4 py-2 text-white hover:bg-gray-600"
            onClick={() => {
              setSearchTerm("");
              setPlatform("");
              setGenre("");
            }}
          >
            Limpiar filtros
          </button>
        </div>
      </div>
    </div>
  );
};

export default Filtradores;
