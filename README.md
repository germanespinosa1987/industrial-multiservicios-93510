# Industrial Multiservicios

Sitio web de mantenimiento industrial desarrollado con React como proyecto del curso **React JS (comisión 93510)**. Muestra un catálogo de productos en tarjetas interactivas, con navegación entre páginas (React Router), filtro por categoría, detalle de producto y un carrito de compras funcional con estado global (Context API).

## Funcionalidades

- Navbar responsive con React Bootstrap, links a categorías y widget de carrito (`CartWidget`) con la cantidad real de unidades agregadas
- Navegación con React Router, sin recargar la página
- Catálogo de productos cargado de forma asíncrona (promesa + `useEffect`), con estados de carga y error
- Filtro de productos por categoría desde el navbar
- Página de detalle de cada producto (`/item/:id`)
- Carrito de compras con estado global (`CartContext`): agregar, eliminar, vaciar y calcular totales
- Sin productos duplicados: si el producto ya está en el carrito, se suma la cantidad al item existente
- Validación de stock: no se puede agregar más cantidad que la disponible
- Página de carrito (`/cart`) con subtotal por producto, total general y renderizado condicional cuando está vacío
- Página de error 404 para rutas que no existen, con link para volver al inicio
- Listado dinámico con `.map()`, separado en `ItemListContainer`, `ItemList` e `Item`
- Contador de cantidad con botón "Agregar al carrito" (`ItemCount`, `useState`)
- Botón de favorito en cada tarjeta
- Grilla adaptable a distintos tamaños de pantalla
- Footer

## Navegación con React Router

La navegación se hace con `react-router-dom`. Las rutas se definen en `App.jsx`:

| Ruta | Componente | Qué muestra |
|---|---|---|
| `/` | `ItemListContainer` | Todos los productos |
| `/category/:categoryId` | `ItemListContainer` | Productos de una categoría |
| `/item/:id` | `ItemDetailContainer` | Detalle de un producto |
| `/cart` | `Cart` | Carrito de compras |
| `*` | `Error` | Página 404 para cualquier ruta que no exista |

```jsx
<Routes>
          <Route path="/" element={<ItemListContainer greeting="¡Bienvenido a mi App!" subtitle="Nuestros productos" />} />
          <Route path="/category/:categoryId" element={<ItemListContainer greeting="Estas en la categoria:" subtitle="Productos disponibles:" />} />
          <Route path="/item/:id" element={<ItemDetailContainer />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="*" element={<Error />} />
</Routes>
```

### Filtro por categoría

Los links del navbar apuntan a `/category/<categoria>`. Las categorías disponibles son **Perifericos**, **Electricidad** y **Equipos**.

`ItemListContainer` lee el parámetro de la URL con `useParams` y filtra los productos. Si no hay categoría (ruta `/`), muestra todos. Como `categoryId` está en el array de dependencias, el `useEffect` se vuelve a ejecutar cada vez que cambia la categoría:

```jsx
const { categoryId } = useParams()

useEffect(() => {
    const fetchProducts = async () => {
        setLoading(true)
        setError(null)
        try {
            const data = await getProducts()
            const filtered = categoryId
                ? data.filter((p) => p.category === categoryId)
                : data
            setData(filtered)
        } catch (err) {
            setError(err.message)
        } finally {
            setLoading(false)
        }
    }
    fetchProducts()
}, [categoryId])
```

### Detalle de producto

Cada card tiene un botón que navega a `/item/:id`. `ItemDetailContainer` toma el `id` de la URL con `useParams` y pide ese producto con `getProductById`:

```jsx
const { id } = useParams()

useEffect(() => {
    getProductById(id)
        .then((p) => setProduct(p))
        .catch((e) => setError(e.message))
}, [id])
```

`useParams` devuelve el `id` siempre como string, mientras que en los mocks es un número. Por eso `getProductById` compara ambos como string:

```js
const product = products.find((p) => String(p.id) === String(productId))
```

Si el producto no existe, la promesa se rechaza con el mensaje "Producto no encontrado", que se muestra en pantalla.

## Carrito de compras (Context API)

El estado del carrito vive en un contexto global, definido en `src/context/CartContext.jsx`. El `CartProvider` envuelve toda la app en `main.jsx`, así cualquier componente puede leer o modificar el carrito, y los datos no se pierden al navegar entre rutas.

```jsx
<CartProvider>
  <App />
</CartProvider>
```

### Qué expone el contexto

| Valor | Para qué sirve |
|---|---|
| `cart` | Array de productos agregados, cada uno con su `quantity` |
| `addItem(item, quantity)` | Agrega un producto o suma cantidad si ya existe |
| `removeItem(id)` | Elimina un producto del carrito |
| `clear()` | Vacía el carrito |
| `isInCart(id)` | Indica si un producto ya está en el carrito |
| `getQuantity(id)` | Devuelve cuántas unidades de un producto hay en el carrito |
| `totalItems` | Cantidad total de unidades (la usa el `CartWidget`) |
| `totalPrice` | Precio total del carrito (lo usa `Cart`) |

### Actualizaciones inmutables

Nunca se modifica el array original: siempre se crean copias. `addItem` usa `.map()` para sumar cantidad a un item existente y el spread (`[...prev]`) para agregar uno nuevo. Además usa la forma `setCart(prev => ...)`, que siempre trabaja con el estado más reciente:

```jsx
const addItem = (item, quantity) => {
    setCart((prev) => {
        const existe = prev.find((p) => p.id === item.id)
        if (existe) {
            return prev.map((p) =>
                p.id === item.id ? { ...p, quantity: p.quantity + quantity } : p
            )
        }
        return [...prev, { ...item, quantity }]
    })
}
```

### Validación de stock

En `ItemDetail`, el stock disponible es el stock del producto menos lo que ya hay en el carrito. `ItemCount` recibe ese valor y no deja superarlo. Si ya se agregó todo el stock, se muestra un mensaje en lugar del contador:

```jsx
const enCarrito = getQuantity(product.id)
const disponible = product.stock - enCarrito

{disponible > 0 ? (
    <ItemCount stock={disponible} onAdd={addToCart} />
) : (
    <p>Ya agregaste todo el stock disponible.</p>
)}
```

### CartWidget

El `CartWidget` del navbar consume el contexto y muestra `totalItems`, que se actualiza apenas se agrega o elimina un producto. Además es un link a `/cart`.

### Vista del carrito

`Cart.jsx` usa renderizado condicional:

- **Carrito vacío:** muestra un mensaje y un botón para volver al catálogo.
- **Con productos:** muestra una tabla con precio, cantidad y subtotal por item, el total general, un botón para eliminar cada producto, un botón para vaciar el carrito y un botón "Finalizar compra" (por ahora es un placeholder).

> El carrito se guarda en el estado de React, por lo que se vacía al recargar la página.

## Carga asíncrona de productos

Los productos no están escritos en el JSX: vienen de promesas que simulan una API.

### Las promesas

En `src/mocks/AsyncMoks.js`, la función `getProducts` devuelve una `Promise` que se resuelve a los 2 segundos con el array de productos:

```js
export const getProducts = () => {
    return new Promise((resolve) => {
        setTimeout(() => resolve(products), 2000)
    })
}
```

En `src/services/getProductById.js`, `getProductById` busca un producto por id y lo resuelve (o rechaza si no existe), también con 2 segundos de demora.

El `setTimeout` simula el tiempo de respuesta de un servidor. Si una promesa se rechaza (`reject`), el error se captura en el componente.

### Estados de los componentes

| Estado | Para qué sirve |
|---|---|
| `data` / `product` | Guarda los productos (o el producto) obtenidos |
| `loading` | Indica si la carga está en curso |
| `error` | Guarda el mensaje si algo falla |

En el listado, el bloque `try/catch/finally` garantiza que `loading` siempre vuelva a `false`, así la pantalla nunca queda cargando para siempre.

### Separación de responsabilidades

- `ItemListContainer`: obtiene los datos, filtra por categoría y maneja los estados de carga y error.
- `ItemList`: recibe los productos por props y los recorre con `.map()`, usando el `id` como `key`.
- `Item`: muestra la card de un producto.
- `ItemDetailContainer`: obtiene un producto según el `id` de la URL.
- `ItemDetail`: muestra el detalle, calcula el stock disponible y agrega al carrito.
- `ItemCount`: contador de cantidad con botón "Agregar al carrito"; avisa la cantidad elegida con la prop `onAdd`.
- `Cart`: lista los productos del carrito, calcula totales y permite eliminar.

## Tecnologías

- React
- React Router
- Context API
- Vite
- React Bootstrap y Bootstrap
- CSS

## Instalación y uso

1. Clonar el repositorio:
   ```bash
   git clone https://github.com/germanespinosa1987/industrial-multiservicios-93510.git
   ```
2. Entrar a la carpeta e instalar las dependencias:
   ```bash
   cd industrial-multiservicios-93510
   npm install
   ```
3. Iniciar el servidor de desarrollo:
   ```bash
   npm run dev
   ```
4. Abrir en el navegador la URL que muestra la terminal (normalmente `http://localhost:5173`).

## Estructura del proyecto

```
industrial-multiservicios-93510/
├── public/
│   └── images/
│       ├── bomba_industrial.webp
│       ├── equipos_mantenimiento.webp
│       ├── motor_electrico.webp
│       ├── sensores_industriales.webp
│       └── tablero_electrico.webp
└── src/
    ├── assets/
    ├── components/
    │   ├── Cart.jsx / .css
    │   ├── CartWidget.jsx / .css
    │   ├── Error.jsx
    │   ├── Footer.jsx
    │   ├── Item.jsx / .css
    │   ├── ItemCount.jsx / .css
    │   ├── ItemDetail.jsx
    │   ├── ItemDetailContainer.jsx
    │   ├── ItemList.jsx
    │   ├── ItemListContainer.jsx / .css
    │   └── Navbar.jsx
    ├── context/
    │   └── CartContext.jsx
    ├── mocks/
    │   └── AsyncMoks.js
    ├── services/
    │   └── getProductById.js
    ├── App.css
    ├── App.jsx
    ├── index.css
    └── main.jsx
```

## Autor

German Espinosa
[germanespinosa1987](https://github.com/germanespinosa1987)
