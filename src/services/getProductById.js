import { doc, getDoc } from "firebase/firestore"
import { db } from "./firebase"

export const getProductById = async (productId) => {
    const docRef = doc(db, "products", String(productId))
    const snapshot = await getDoc(docRef)

    if (!snapshot.exists()) return null

    return { ...snapshot.data(), id: snapshot.id }
}