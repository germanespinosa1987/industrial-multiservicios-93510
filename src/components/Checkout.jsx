import { useState } from "react"
import { Link, Navigate } from "react-router-dom"
import { useCart } from "./CartContext"
import { useAuth } from "./AuthContext"
import { createOrder } from "../services/createOrder"
import LoaderComponent from "./LoaderComponent"
import "./Checkout.css"

const initialForm = {
    fullName: "",
    phone: "",
    address: "",
    city: "",
    notes: "",
}

const validate = (form) => {
    const errors = {}
    if (form.fullName.trim().length < 3) errors.fullName = "Ingresá tu nombre y apellido."
    if (!/^\d{8,15}$/.test(form.phone.trim())) errors.phone = "Ingresá un teléfono válido (solo números, 8 a 15 dígitos)."
    if (form.address.trim().length < 5) errors.address = "Ingresá una dirección válida."
    if (form.city.trim().length < 2) errors.city = "Ingresá la ciudad."
    return errors
}

function Checkout() {
    const { cart, clear, totalPrice } = useCart()
    const { user } = useAuth()

    const [form, setForm] = useState(initialForm)
    const [errors, setErrors] = useState({})
    const [submitError, setSubmitError] = useState(null)
    const [submitting, setSubmitting] = useState(false)
    const [orderId, setOrderId] = useState(null)

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value })
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setSubmitError(null)

        if (!user) {
            setSubmitError("Tenés que iniciar sesión para comprar.")
            return
        }
        if (cart.length === 0) {
            setSubmitError("Tu carrito está vacío.")
            return
        }

        const validationErrors = validate(form)
        setErrors(validationErrors)
        if (Object.keys(validationErrors).length > 0) return

        setSubmitting(true)
        try {
            const id = await createOrder({ user, buyer: form, cart, total: totalPrice })
            setOrderId(id)
            clear()
        } catch (err) {
            console.error(err)
            setSubmitError("No pudimos registrar tu compra. Intentá de nuevo.")
        } finally {
            setSubmitting(false)
        }
    }

    // La confirmación va antes del chequeo de carrito vacío,
    // porque después de comprar el carrito queda vacío.
    if (orderId) {
        return (
            <section className="checkout-box">
                <h2>¡Compra registrada!</h2>
                <p>Tu número de orden es:</p>
                <p className="order-id">{orderId}</p>
                <Link to="/" className="checkout-link">Volver al catálogo</Link>
            </section>
        )
    }

    if (cart.length === 0) return <Navigate to="/" replace />

    if (submitting) return <LoaderComponent text="Registrando tu compra..." />

    return (
        <section className="checkout-box">
            <h2>Finalizar compra</h2>

            <div className="checkout-summary">
                {cart.map((item) => (
                    <p key={item.id}>
                        {item.name} x{item.quantity} — ${item.price * item.quantity}
                    </p>
                ))}
                <p className="checkout-total">Total: ${totalPrice}</p>
            </div>

            <form onSubmit={handleSubmit} noValidate>
                <label htmlFor="fullName">Nombre y apellido</label>
                <input id="fullName" name="fullName" value={form.fullName} onChange={handleChange} />
                {errors.fullName && <span className="field-error">{errors.fullName}</span>}

                <label htmlFor="phone">Teléfono</label>
                <input id="phone" name="phone" value={form.phone} onChange={handleChange} />
                {errors.phone && <span className="field-error">{errors.phone}</span>}

                <label htmlFor="address">Dirección</label>
                <input id="address" name="address" value={form.address} onChange={handleChange} />
                {errors.address && <span className="field-error">{errors.address}</span>}

                <label htmlFor="city">Ciudad</label>
                <input id="city" name="city" value={form.city} onChange={handleChange} />
                {errors.city && <span className="field-error">{errors.city}</span>}

                <label htmlFor="notes">Información adicional (opcional)</label>
                <textarea id="notes" name="notes" rows="3" value={form.notes} onChange={handleChange} />

                {submitError && <p className="submit-error">{submitError}</p>}

                <button type="submit">Confirmar compra</button>
            </form>
        </section>
    )
}

export default Checkout