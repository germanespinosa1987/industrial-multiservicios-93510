import { useContext } from "react"
import { Link } from "react-router-dom"
import ItemCount from "./ItemCount"
import { CartContext } from "./CartContext"
import "./ItemDetail.css"

function ItemDetail({ product }) {
    const { name, img, price, category, description, stock } = product
    const { addItem, getQuantity, isInCart } = useContext(CartContext)

    const enCarrito = getQuantity(product.id)
    const disponible = stock - enCarrito

    const addToCart = (cantidad) => {
        addItem(product, cantidad)
    }

    return (
        <div className="item-detail">
            <img src={img} alt={name} />
            <div className="item-detail-info">
                <h2>{name}</h2>
                <p>Categoría: {category}</p>
                <p>{description}</p>
                <p className="item-detail-price">Precio: ${price}</p>
                <p>Stock disponible: {disponible}</p>

                {disponible > 0 ? (
                    <ItemCount stock={disponible} onAdd={addToCart} />
                ) : (
                    <p>Ya agregaste todo el stock disponible.</p>
                )}

                {isInCart(product.id) && (
                    <div className="in-cart-notice">
                        <p className="in-cart-text">✔ Este producto ya está en tu carrito.</p>
                        <Link to="/cart" className="in-cart-link">Ir al carrito</Link>
                    </div>
                )}
            </div>
        </div>
    )
}

export default ItemDetail