import { useContext } from "react"
import { Link } from "react-router-dom"
import { CartContext } from "./CartContext"
import "./CartWidget.css"

function CartWidget() {
    const { totalItems } = useContext(CartContext)

    return (
        <Link to="/cart" className="cart-widget">
            <span className="cart-icon">🛒{totalItems > 0 && <b>{totalItems}</b>}</span>
        </Link>
    )
}

export default CartWidget