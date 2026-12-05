import { Navigate, useLocation } from "react-router-dom"
import { useAuth } from "./AuthContext"
import LoaderComponent from "./LoaderComponent"

function ProtectedRoute({ children }) {
    const { user, loading } = useAuth()
    const location = useLocation()

    if (loading) return <LoaderComponent text="Verificando sesión..." />

    if (!user) {
        return <Navigate to="/login" state={{ from: location }} replace />
    }

    return children
}

export default ProtectedRoute