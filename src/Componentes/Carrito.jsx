const Carrito = ({
  cart,
  onFinalizarCompra,
  onQuitar,
  clienteNombre,
  setClienteNombre,
  clienteCorreo,
  setClienteCorreo,
  procesandoCompra
}) => {
  const total = cart.reduce(
    (acumulado, item) => acumulado + Number(item.price) * item.quantity,
    0
  );

  const compraDeshabilitada =
    procesandoCompra ||
    !clienteNombre.trim() ||
    !clienteCorreo.trim() ||
    cart.length === 0;

  const enviarCompra = (event) => {
    event.preventDefault();
    if (!compraDeshabilitada) onFinalizarCompra();
  };

  return (
    <div className="rounded-lg border border-blue-100 bg-white p-5 shadow-sm">
      <h2 className="mb-4 flex items-center gap-2 text-xl font-bold">Carrito</h2>

      {cart.length === 0 ? (
        <p className="text-sm italic text-gray-500">Tu carrito está vacío.</p>
      ) : (
        <>
          <ul className="mb-4 max-h-60 space-y-3 overflow-y-auto pr-2">
            {cart.map((item) => (
              <li key={item.id} className="flex items-center justify-between gap-3 border-b pb-2">
                <div className="flex min-w-0 items-center">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="me-3 h-[70px] w-[55px] rounded object-cover"
                  />
                  <div className="min-w-0">
                    <p className="line-clamp-1 text-sm font-semibold">{item.title}</p>
                    <p className="text-xs text-gray-500">Cantidad: {item.quantity}</p>
                    <p className="text-xs text-gray-500">
                      ${Number(item.price).toLocaleString("es-CL")} c/u
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-3">
                  <p className="text-sm font-semibold">
                    ${(Number(item.price) * item.quantity).toLocaleString("es-CL")}
                  </p>
                  <button
                    type="button"
                    onClick={() => onQuitar(item.id)}
                    className="rounded border border-red-500 px-2 py-1 text-xs text-red-500 transition hover:bg-red-50"
                    aria-label={`Quitar una unidad de ${item.title}`}
                  >
                    Quitar
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <div className="flex items-center justify-between border-t pt-4">
            <span className="font-bold text-gray-700">Total:</span>
            <span className="text-xl font-bold text-green-600">
              ${total.toLocaleString("es-CL")}
            </span>
          </div>

          <form onSubmit={enviarCompra} className="mt-5 space-y-3">
            <h3 className="font-semibold text-gray-800">Datos del comprador</h3>
            <div>
              <label htmlFor="cliente-nombre" className="mb-1 block text-sm font-medium text-gray-700">
                Nombre completo
              </label>
              <input
                id="cliente-nombre"
                type="text"
                value={clienteNombre}
                onChange={(event) => setClienteNombre(event.target.value)}
                maxLength={120}
                autoComplete="name"
                required
                className="w-full rounded border border-gray-300 px-3 py-2 text-sm text-gray-900 outline-none focus:border-green-500 focus:ring-2 focus:ring-green-200"
                placeholder="Ingresa tu nombre"
              />
            </div>

            <div>
              <label htmlFor="cliente-correo" className="mb-1 block text-sm font-medium text-gray-700">
                Correo electrónico
              </label>
              <input
                id="cliente-correo"
                type="email"
                value={clienteCorreo}
                onChange={(event) => setClienteCorreo(event.target.value)}
                autoComplete="email"
                required
                className="w-full rounded border border-gray-300 px-3 py-2 text-sm text-gray-900 outline-none focus:border-green-500 focus:ring-2 focus:ring-green-200"
                placeholder="correo@ejemplo.com"
              />
            </div>

            <button
              type="submit"
              disabled={compraDeshabilitada}
              className="mt-2 w-full rounded bg-green-600 py-2 font-bold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:bg-gray-400"
            >
              {procesandoCompra ? "Procesando compra..." : "Finalizar compra"}
            </button>
          </form>
        </>
      )}
    </div>
  );
};

export default Carrito;
