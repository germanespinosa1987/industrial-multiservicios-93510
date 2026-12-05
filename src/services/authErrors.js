export const getAuthErrorMessage = (code) => {
    switch (code) {
        case "auth/email-already-in-use":
            return "Ese email ya está registrado."
        case "auth/invalid-email":
            return "El email no es válido."
        case "auth/weak-password":
            return "La contraseña debe tener al menos 6 caracteres."
        case "auth/invalid-credential":
        case "auth/user-not-found":
        case "auth/wrong-password":
            return "Email o contraseña incorrectos."
        case "auth/too-many-requests":
            return "Demasiados intentos. Probá de nuevo en unos minutos."
        case "auth/network-request-failed":
            return "Error de conexión. Revisá tu internet."
        default:
            return "Ocurrió un error. Intentá de nuevo."
    }
}