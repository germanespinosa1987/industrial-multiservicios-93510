import "./LoaderComponent.css"

function LoaderComponent({ text = "Cargando..." }) {
    return (
        <div className="loader-container">
            <div className="loader-spinner"></div>
            <p className="loader-text">{text}</p>
        </div>
    )
}

export default LoaderComponent