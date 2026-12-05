import { useState, useEffect } from "react"
import ItemList from "./ItemList"
import "./ItemListContainer.css"
import { useParams } from "react-router-dom"
import { collection, getDocs,query,where} from "firebase/firestore"
import { db } from "../services/firebase"
import LoaderComponent from "./LoaderComponent"

function ItemListContainer({ greeting, subtitle }) {
    const [items, setData] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)
    const { categoryId } = useParams()

    useEffect(() => {
    setLoading(true)
    setError(null)

    const prodColl = collection(db, "products")
    const q = categoryId
        ? query(prodColl, where("category", "==", categoryId))
        : prodColl

    getDocs(q)
        .then((res) => {
            const list = res.docs.map((doc) => ({
                ...doc.data(),
                id: doc.id
            }))
            setData(list)
        })
        .catch((err) => {
            console.log(err)
            setError(err.message)
        })
        .finally(() => setLoading(false))
}, [categoryId])

    return (
        <section className="item-list-container">
            <h1 className="item-list-title">{greeting} {categoryId}</h1>
            <h2 className="item-list-subtitle">{subtitle}</h2>

{loading && <LoaderComponent text="Cargando productos..." />}

{error && <h2>{error}</h2>}
{!loading && !error && items.length === 0 && (
    <p className="item-list-empty">
        {categoryId
            ? `No hay productos en la categoría "${categoryId}".`
            : "No hay productos disponibles."}
    </p>
)}
{!loading && !error && items.length > 0 && <ItemList items={items} />}
        </section>
    )
}

export default ItemListContainer
