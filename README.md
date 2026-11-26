# GameStoreX — Frontend

Aplicación web de una tienda de videojuegos desarrollada con React, TypeScript y Vite. El frontend consume la API REST del repositorio [gamestorex-backend](https://github.com/pxstalhellsing/gamestorex-backend), desarrollada con Django REST Framework y MongoDB.

## Funcionalidades

- Consulta del catálogo desde Django mediante `GET /api/videojuegos/`.
- Búsqueda por título y filtros por plataforma y categoría. Los filtros se generan a partir de los datos recibidos desde el backend.
- Vista de detalle de cada videojuego.
- Carrito con control de cantidades según el stock disponible.
- Registro de pedidos mediante `POST /api/pedidos/`.
- Validación del nombre y correo del comprador antes de enviar el pedido.
- Actualización del catálogo después de una compra para reflejar el stock restante.
- Lista local de videojuegos favoritos.

## Tecnologías

- React 19, TypeScript 6, Vite, Tailwind CSS 4 y Fetch API.

## Estructura principal

```text
src/
├── App.tsx
├── main.tsx
├── index.css
├── Componentes/
│   ├── Navbar.jsx
│   ├── Filtradores.jsx
│   ├── ListaJuegos.jsx
│   ├── TarjetaJuegos.jsx
│   ├── Carrito.jsx
│   ├── Favoritos.jsx
│   └── types.ts
└── services/
    ├── api.ts
    └── app.ts (reexporta api.ts por compatibilidad)
```

## Configuración y ejecución

Requisitos: Node.js compatible con Vite y npm.

1. Clonar el repositorio:
   ```bash
   git clone https://github.com/pxstalhellsing/gamestorex.git
   cd gamestorex
   ```

2. Instalar dependencias:
   ```bash
   npm install
   ```

3. (Opcional) Crear `.env.local` para cambiar la dirección de la API:
   ```env
   VITE_API_URL=http://127.0.0.1:8000/api
   ```
   Si no se define, se utiliza esa URL por defecto.

4. Iniciar el frontend:
   ```bash
   npm run dev
   ```
   Vite normalmente estará disponible en `http://localhost:5173`.

5. Comprobar la compilación:
   ```bash
   npm run build
   ```

## Comunicación con el backend

Antes de utilizar la tienda, iniciar Django en `http://127.0.0.1:8000` y permitir el origen local de Vite mediante CORS.

- Al abrir la aplicación, React consulta `GET /api/videojuegos/`.
- Al finalizar una compra, envía `cliente_nombre`, `cliente_correo` y `detalles` con el ID de cada videojuego y su cantidad.
- El backend valida el pedido, calcula el total y descuenta el stock. Después, el frontend vuelve a consultar el catálogo.

El serializador actual del backend no entrega imagen ni calificación. Por eso, el frontend utiliza una imagen de marcador de posición y muestra "No disponible" para la calificación.

## Catálogo de datos

`public/games.json` permanece en el repositorio como archivo de datos original, pero la aplicación integrada obtiene el catálogo desde Django. El script `seed_data.py` del backend puede importar un archivo `games.json` colocado en la raíz del repositorio backend; no lee automáticamente el archivo del frontend.
