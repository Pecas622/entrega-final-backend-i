# Entrega Final – Programación Backend I

Servidor de ecommerce con **Express**, **MongoDB (Mongoose)** como persistencia principal, **Handlebars** para las vistas y **Socket.io** para la vista en tiempo real.

## Cómo correrlo

```bash
npm install
cp .env.example .env   # completar MONGO_URL con tu cadena de MongoDB Atlas (o local)
npm run seed           # carga 24 productos de ejemplo
npm start              # http://localhost:8080
```

Si no hay `.env`, usa `mongodb://127.0.0.1:27017/ecommerce`.

## Productos – `/api/products`

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/products` | Lista paginada (ver query params) |
| GET | `/api/products/:pid` | Un producto |
| POST | `/api/products` | Crea un producto |
| PUT | `/api/products/:pid` | Actualiza un producto |
| DELETE | `/api/products/:pid` | Elimina un producto |

**Query params de `GET /api/products`** (todos opcionales):

- `limit`: cantidad por página (por defecto 10)
- `page`: página (por defecto 1)
- `sort`: `asc` o `desc`, ordena por precio (sin sort no se ordena)
- `query`: filtro
  - por categoría: `?query=remeras` o `?query=category:remeras`
  - por disponibilidad: `?query=disponible` (status true y stock > 0), `?query=status:true` / `status:false`

Ejemplo: `GET /api/products?limit=5&page=2&sort=desc&query=calzado`

Respuesta:

```json
{
  "status": "success",
  "payload": [ ... ],
  "totalPages": 3,
  "prevPage": 1,
  "nextPage": 3,
  "page": 2,
  "hasPrevPage": true,
  "hasNextPage": true,
  "prevLink": "/api/products?limit=5&page=1&sort=desc&query=calzado",
  "nextLink": "/api/products?limit=5&page=3&sort=desc&query=calzado"
}
```

## Carritos – `/api/carts`

| Método | Ruta | Descripción |
|---|---|---|
| POST | `/api/carts` | Crea un carrito vacío |
| GET | `/api/carts/:cid` | Trae el carrito con los productos completos (`populate`) |
| POST | `/api/carts/:cid/products/:pid` | Agrega un producto (suma 1, o `{ "quantity": n }`) |
| DELETE | `/api/carts/:cid/products/:pid` | Elimina ese producto del carrito |
| PUT | `/api/carts/:cid` | Reemplaza todos los productos. Body: `[{ "product": "<pid>", "quantity": 2 }]` |
| PUT | `/api/carts/:cid/products/:pid` | Actualiza solo la cantidad. Body: `{ "quantity": 5 }` |
| DELETE | `/api/carts/:cid` | Vacía el carrito |

En el modelo `Cart`, cada item de `products` guarda solo el `ObjectId` con `ref: 'products'`; al pedir el carrito se desglosa con `populate`.

## Vistas

- `/products`: productos paginados, con filtros por categoría/disponibilidad, orden por precio y cantidad por página. Cada producto tiene **Ver detalle** y **Agregar al carrito**.
- `/products/:pid`: detalle completo con botón para agregar al carrito.
- `/carts/:cid`: lista solo los productos de ese carrito, con subtotales, total, quitar producto y vaciar.
- `/realtimeproducts`: alta y baja de productos por websockets.

El carrito se crea la primera vez que agregás un producto y su id queda guardado en el navegador; el link **Mi carrito** lleva a `/carts/:cid`.

## Estructura

```
src/
├── app.js
├── config/db.js
├── models/        product.model.js, cart.model.js
├── dao/           ProductManager.js, CartManager.js
├── routes/
│   ├── api/       products.routes.js, carts.routes.js
│   └── views.routes.js
├── views/         layouts, products, carts, realTimeProducts
├── public/        js, css
├── scripts/seed.js
└── utils.js
```
