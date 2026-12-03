import { useState } from "react"
import "./ItemCount.css"

function ItemCount({ stock, onAdd }) {
    const [cantidad, setCantidad] = useState(0)

    const handleSumar = () => {
        setCantidad(prev => (prev < stock ? prev + 1 : prev))
    }

    const handleRestar = () => {
        setCantidad(prev => (prev > 0 ? prev - 1 : 0))
    }

    const handleAgregar = () => {
        onAdd(cantidad)
        setCantidad(0)
    }

    return (
        <div className="item-count">
            <div className="item-count-controls">
                <button onClick={handleRestar} disabled={cantidad === 0}>-</button>
                <span>{cantidad}</span>
                <button onClick={handleSumar} disabled={cantidad === stock}>+</button>
            </div>
            <button
                onClick={handleAgregar}
                className="item-count-add"
                disabled={cantidad === 0}
            >
                Agregar al carrito
            </button>
        </div>
    )
}

export default ItemCount