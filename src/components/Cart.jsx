import { Link, useNavigate } from "react-router-dom"
import { useCart } from "./CartContext"
import "./Cart.css"

function Cart() {
    const { cart, removeItem, clear, totalPrice } = useCart()
    const navigate = useNavigate()

    if (cart.length === 0) {
        return (
            <div className="cart-empty">
                <h2>Tu carrito está vacío 🛒</h2>
                <p>Todavía no sumaste nada. ¡Mirá el catálogo y encontrá lo que necesitás!</p>
                <Link to="/">Volver al catálogo</Link>
            </div>
        )
    }

    return (
        <div className="cart">
            <h2>Tu carrito</h2>

            <table>
                <thead>
                    <tr>
                        <th>Producto</th>
                        <th>Precio</th>
                        <th>Cantidad</th>
                        <th>Subtotal</th>
                        <th></th>
                    </tr>
                </thead>
                <tbody>
                    {cart.map((item) => (
                        <tr key={item.id}>
                            <td>{item.name}</td>
                            <td>${item.price}</td>
                            <td>{item.quantity}</td>
                            <td>${item.price * item.quantity}</td>
                            <td>
                                <button className="btn-remove" onClick={() => removeItem(item.id)}>
                                    Eliminar
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>

            <h3 className="cart-total">Total: ${totalPrice}</h3>

            <div className="cart-actions">
                <button className="btn-clear" onClick={clear}>Vaciar carrito</button>
                <button className="btn-checkout" onClick={() => navigate("/checkout")}>
                    Finalizar compra
                </button>
            </div>
        </div>
    )
}

export default Cart