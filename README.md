# Industrial Multiservicios

E-commerce de mantenimiento industrial desarrollado con React como proyecto del curso **React JS (comisión 93510)**. El catálogo se obtiene desde **Cloud Firestore**, los usuarios se registran e inician sesión con **Firebase Authentication**, y las compras se registran como órdenes reales en Firestore a través de un checkout protegido.

## Funcionalidades

- Navbar responsive (React Bootstrap) con links a categorías, widget de carrito con la cantidad real de unidades y, según la sesión, links a "Ingresar" / "Registrarse" o el email del usuario con el botón "Cerrar sesión"
- Navegación con React Router, sin recargar la página
- Catálogo cargado desde Cloud Firestore, con loader y manejo de errores
- Filtro por categoría resuelto en Firestore con `query` y `where`
- Detalle de producto (`/item/:id`) obtenido con `doc` y `getDoc`, con mensaje específico si el producto no existe
- Carrito con estado global (`CartContext`): agregar, eliminar, vaciar y calcular totales, sin productos duplicados
- Validación de stock: no se puede agregar más cantidad que la disponible
- Registro, inicio y cierre de sesión con email y contraseña (`AuthContext`), con mensajes de error claros
- La sesión se mantiene al recargar la página (`onAuthStateChanged`)
- Checkout protegido (`/checkout`): requiere sesión iniciada y carrito con productos
- Formulario de datos de entrega con validación de campos
- Generación de órdenes en la colección `orders` con `addDoc` y `serverTimestamp()`
- Pantalla de confirmación con el ID de la orden; el carrito solo se vacía si la orden se guardó correctamente
- Página 404 para rutas inexistentes

## Tecnologías

- React
- React Router
- Context API
- Firebase (Cloud Firestore y Authentication)
- Vite
- React Bootstrap y Bootstrap
- CSS

## Instalación y ejecución

1. Clonar el repositorio:
   ```bash
   git clone https://github.com/germanespinosa1987/industrial-multiservicios-93510.git
   ```
2. Entrar a la carpeta e instalar las dependencias:
   ```bash
   cd industrial-multiservicios-93510
   npm install
   ```
3. Crear el archivo `.env` en la raíz del proyecto (ver la sección siguiente).
4. Iniciar el servidor de desarrollo:
   ```bash
   npm run dev
   ```
5. Abrir en el navegador la URL que muestra la terminal (normalmente `http://localhost:5173`).

## Variables de entorno

La configuración de Firebase se lee desde variables de entorno. El archivo `.env` **no se sube al repositorio** (está en `.gitignore`). En la raíz hay un archivo `.env.example` con los nombres de las variables; hay que copiarlo como `.env` y completar los valores:

```
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
```

Los valores reales se entregan por separado al docente. Después de crear o modificar el `.env` hay que reiniciar el servidor de desarrollo.

## Rutas

| Ruta | Componente | Qué muestra |
|---|---|---|
| `/` | `ItemListContainer` | Todos los productos |
| `/category/:categoryId` | `ItemListContainer` | Productos de una categoría |
| `/item/:id` | `ItemDetailContainer` | Detalle de un producto |
| `/cart` | `Cart` | Carrito de compras |
| `/login` | `Login` | Inicio de sesión |
| `/register` | `Register` | Registro de usuario |
| `/checkout` | `Checkout` (protegida con `ProtectedRoute`) | Resumen, formulario de entrega y confirmación |
| `*` | `Error` | Página 404 |

Las categorías disponibles son **Perifericos**, **Electricidad** y **Equipos**.

## Firebase

### Colecciones de Firestore

**`products`**: catálogo de productos. Se lee desde `ItemListContainer` (listado y filtro por categoría) y desde `getProductById` (detalle). El ID del documento es el que viaja en la URL (`/item/:id`).

Ejemplo de documento:

```json
{
  "name": "Equipos de mantenimiento",
  "category": "Equipos",
  "description": "Equipos de mantenimiento de alta calidad para uso en entornos industriales.",
  "price": 550000,
  "stock": 20,
  "img": "/images/equipos_mantenimiento.webp"
}
```

`price` y `stock` son numéricos. El valor de `category` debe coincidir exactamente con el de la URL.

**`orders`**: órdenes de compra, creadas desde el checkout con `addDoc`.

Ejemplo de documento:

```json
{
  "userId": "uid-del-usuario-autenticado",
  "userEmail": "usuario@ejemplo.com",
  "buyer": {
    "fullName": "Nombre Apellido",
    "phone": "1122334455",
    "address": "Calle 123",
    "city": "Ciudad",
    "notes": "Información adicional (opcional)"
  },
  "items": [
    { "id": "idDelProducto", "name": "Equipos de mantenimiento", "price": 550000, "quantity": 2 }
  ],
  "total": 1100000,
  "createdAt": "serverTimestamp()"
}
```

### Reglas de seguridad

Cualquiera puede leer el catálogo; solo un usuario autenticado puede crear órdenes, y el `userId` de la orden debe coincidir con el usuario que la envía. El resto de las operaciones está bloqueado:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    match /products/{productId} {
      allow read: if true;
    }

    match /orders/{orderId} {
      allow create: if request.auth != null
                    && request.resource.data.userId == request.auth.uid;
    }
  }
}
```

### Autenticación

Se usa Firebase Authentication con el proveedor **Correo electrónico/contraseña**. El estado del usuario se gestiona de forma global en `AuthContext`, que expone:

| Valor | Para qué sirve |
|---|---|
| `user` | Usuario autenticado actual (o `null`) |
| `loading` | `true` mientras se valida la sesión inicial |
| `register(email, password)` | Registra un usuario |
| `login(email, password)` | Inicia sesión |
| `logout()` | Cierra la sesión |

`ProtectedRoute` espera a que termine `loading` antes de decidir. Si no hay usuario, redirige a `/login` y, después de ingresar, vuelve a la página que se quería visitar.

## Carrito (Context API)

El estado del carrito vive en `CartContext`. Los providers envuelven la app en `App.jsx`.

| Valor | Para qué sirve |
|---|---|
| `cart` | Array de productos agregados, cada uno con su `quantity` |
| `addItem(item, quantity)` | Agrega un producto o suma cantidad si ya existe |
| `removeItem(id)` | Elimina un producto del carrito |
| `clear()` | Vacía el carrito |
| `isInCart(id)` | Indica si un producto ya está en el carrito |
| `getQuantity(id)` | Cantidad de unidades de un producto en el carrito |
| `totalItems` | Cantidad total de unidades (la usa `CartWidget`) |
| `totalPrice` | Precio total del carrito |

Las actualizaciones son inmutables (`map` y spread) y usan la forma `setCart(prev => ...)`. El carrito se guarda en el estado de React, por lo que se vacía al recargar la página.

## Checkout y órdenes

1. Desde el carrito, "Finalizar compra" lleva a `/checkout`.
2. Sin sesión iniciada se redirige a `/login`. Con el carrito vacío se redirige al catálogo.
3. El formulario valida nombre y apellido, teléfono (solo números, 8 a 15 dígitos), dirección y ciudad. La información adicional es opcional.
4. Al confirmar se vuelve a verificar usuario, carrito y datos del formulario, y recién entonces se llama a `createOrder` (`services/createOrder.js`), que guarda el documento en `orders` y devuelve su ID.
5. Si se guardó bien, se muestra el ID de la orden y se vacía el carrito. Si falla, se muestra un mensaje de error y el carrito se conserva.

## Estructura del proyecto

Separación de responsabilidades: los componentes visuales están en `components/` y toda la lógica de Firebase (configuración, consultas, creación de órdenes) está en `services/`.

```
industrial-multiservicios-93510/
├── public/
│   └── images/
├── src/
│   ├── components/
│   │   ├── AuthContext.jsx
│   │   ├── AuthForm.css
│   │   ├── Cart.jsx / .css
│   │   ├── CartContext.jsx
│   │   ├── CartWidget.jsx / .css
│   │   ├── Checkout.jsx / .css
│   │   ├── Error.jsx
│   │   ├── Footer.jsx
│   │   ├── Item.jsx / .css
│   │   ├── ItemCount.jsx / .css
│   │   ├── ItemDetail.jsx / .css
│   │   ├── ItemDetailContainer.jsx
│   │   ├── ItemList.jsx
│   │   ├── ItemListContainer.jsx / .css
│   │   ├── LoaderComponent.jsx / .css
│   │   ├── Login.jsx
│   │   ├── Navbar.jsx
│   │   ├── ProtectedRoute.jsx
│   │   └── Register.jsx
│   ├── services/
│   │   ├── authErrors.js
│   │   ├── createOrder.js
│   │   ├── firebase.js
│   │   └── getProductById.js
│   ├── App.css
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── .env.example
└── .gitignore
```

## Autor

German Espinosa
[germanespinosa1987](https://github.com/germanespinosa1987)
