import { useEffect, useState } from "react"
import { getProductById } from "../services/getProductById"
import ItemDetail from "./ItemDetail"
import { useParams } from "react-router-dom"
import LoaderComponent from "./LoaderComponent"
import { Link } from "react-router-dom"

function ItemDetailContainer() {

    const { id } = useParams();
    const [product, setProduct] = useState(null)
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null)

    useEffect(() => {
        const fetchProduct = async () => {
            setLoading(true);
            setError(null);

            try {
                const p = await getProductById(id);
                setProduct(p);
            } catch (e) {
                setError(e.message);
            } finally {
                setLoading(false);
            }
        };

        fetchProduct();
    }, [id]);

    if (loading) return <LoaderComponent text="Cargando producto..." />

    if (error) {
        return (
            <div className="not-found">
                <h2>Ocurrió un error</h2>
                <p>{error}</p>
                <Link to="/" className="not-found-link">Volver al inicio</Link>
            </div>
        )
    }

    if (!product) {
        return (
            <div className="not-found">
                <h2>Producto no encontrado</h2>
                <p>El producto que buscás no existe o fue eliminado.</p>
                <Link to="/" className="not-found-link">Ver todos los productos</Link>
            </div>
        )
    }

    return <ItemDetail product={product} />
}

export default ItemDetailContainer