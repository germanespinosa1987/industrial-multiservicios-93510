import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { useAuth } from "./AuthContext"
import { getAuthErrorMessage } from "../services/authErrors"
import "./AuthForm.css"

function Register() {
    const { register } = useAuth()
    const navigate = useNavigate()
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [confirm, setConfirm] = useState("")
    const [error, setError] = useState(null)
    const [submitting, setSubmitting] = useState(false)

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError(null)

        if (password !== confirm) {
            setError("Las contraseñas no coinciden.")
            return
        }

        setSubmitting(true)
        try {
            await register(email, password)
            navigate("/")
        } catch (err) {
            setError(getAuthErrorMessage(err.code))
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <section className="auth-form">
            <h2>Crear cuenta</h2>
            <form onSubmit={handleSubmit}>
                <label htmlFor="email">Email</label>
                <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                />

                <label htmlFor="password">Contraseña</label>
                <input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                />

                <label htmlFor="confirm">Repetir contraseña</label>
                <input
                    id="confirm"
                    type="password"
                    value={confirm}
                    onChange={(e) => setConfirm(e.target.value)}
                    required
                />

                {error && <p className="auth-error">{error}</p>}

                <button type="submit" disabled={submitting}>
                    {submitting ? "Creando cuenta..." : "Registrarme"}
                </button>
            </form>
            <p>¿Ya tenés cuenta? <Link to="/login">Iniciá sesión</Link></p>
        </section>
    )
}

export default Register