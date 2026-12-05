import { useState } from "react"
import { Link, useNavigate, useLocation } from "react-router-dom"
import { useAuth } from "./AuthContext"
import { getAuthErrorMessage } from "../services/authErrors"
import "./AuthForm.css"

function Login() {
    const { login } = useAuth()
    const navigate = useNavigate()
    const location = useLocation()
    const from = location.state?.from?.pathname || "/"

    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [error, setError] = useState(null)
    const [submitting, setSubmitting] = useState(false)

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError(null)
        setSubmitting(true)
        try {
            await login(email, password)
            navigate(from, { replace: true })
        } catch (err) {
            setError(getAuthErrorMessage(err.code))
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <section className="auth-form">
            <h2>Iniciar sesión</h2>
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

                {error && <p className="auth-error">{error}</p>}

                <button type="submit" disabled={submitting}>
                    {submitting ? "Ingresando..." : "Ingresar"}
                </button>
            </form>
            <p>¿No tenés cuenta? <Link to="/register">Registrate</Link></p>
        </section>
    )
}

export default Login