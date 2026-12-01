import "./App.css"
import Navbar from './components/Navbar'
import ItemListContainer from './components/ItemListContainer'
import ItemDetailContainer from './components/ItemDetailContainer'
import Footer from './components/Footer'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Error from './components/Error'
import { CartProvider } from './components/CartContext'
import Cart from './components/Cart'

function App() {
return (
  <BrowserRouter>
    <CartProvider>
    <div className="app">
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<ItemListContainer greeting="¡Bienvenido a mi App!" subtitle="Nuestros productos" />} />
          <Route path="/category/:categoryId" element={<ItemListContainer greeting="Estas en la categoria:" subtitle="Productos disponibles:" />} />
          <Route path="/item/:id" element={<ItemDetailContainer />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="*" element={<Error />} />
        </Routes>
      </main>
      <Footer />
    </div>
    </CartProvider>
  </BrowserRouter>
)
}


export default App
