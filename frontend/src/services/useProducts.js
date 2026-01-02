import { useState } from "react"
import {
  searchProducts,
  getProductsByCategory,
  getProductsByParent,
  smartSearchProducts
} from "./productApi"

export default function useProducts() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  /* =========================
     NORMAL SEARCH (UNCHANGED)
  ========================= */

  const fetchBySearch = async (query, filters = {}) => {
    if (!query || !query.trim()) return

    setLoading(true)
    setError(null)

    try {
      const res = await searchProducts(query, filters)
      setItems(Array.isArray(res.data) ? res.data : [])
    } catch {
      setError("Failed to search products")
    } finally {
      setLoading(false)
    }
  }

  /* =========================
     🧠 SMART SEARCH (FIXED)
  ========================= */

  const fetchBySmartSearch = async (query) => {
    if (!query || !query.trim()) return

    setLoading(true)
    setError(null)

    try {
      const res = await smartSearchProducts(query)

      // ✅ IMPORTANT FIX
      setItems(
        Array.isArray(res.data?.results)
          ? res.data.results
          : []
      )
    } catch {
      setError("Failed to smart search products")
    } finally {
      setLoading(false)
    }
  }

  /* =========================
     CATEGORY SEARCH (UNCHANGED)
  ========================= */

  const fetchByCategory = async (categoryId) => {
    setLoading(true)
    setError(null)

    try {
      const res = await getProductsByCategory(categoryId)
      setItems(Array.isArray(res.data) ? res.data : [])
    } catch {
      setError("Failed to load category products")
    } finally {
      setLoading(false)
    }
  }

  /* =========================
     PARENT CATEGORY (UNCHANGED)
  ========================= */

  const fetchByParent = async (parentName) => {
    setLoading(true)
    setError(null)

    try {
      const res = await getProductsByParent(parentName)
      setItems(Array.isArray(res.data) ? res.data : [])
    } catch {
      setError("Failed to load parent category products")
    } finally {
      setLoading(false)
    }
  }
  // 🔮 SEMANTIC / HYBRID SEARCH
  const fetchSemanticSearch = async (query) => {
    setLoading(true)
    setError(null)

    try {
      const res = await axios.get(
        `http://127.0.0.1:8000/search/semantic-hybrid`,
        { params: { q: query } }
      )

      setItems(res.data)
    } catch (err) {
      setError("Semantic search failed")
    } finally {
      setLoading(false)
    }
  }




  /* =========================
     EXPORT (SAFE)
  ========================= */

  return {
    items,
    loading,
    error,
    fetchBySearch,
    fetchBySmartSearch, // 🆕 working now
    fetchByCategory,
    fetchByParent,
    setItems,
    setLoading,
    setError
  }
}
