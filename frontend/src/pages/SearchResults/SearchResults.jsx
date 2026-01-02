import { useSearchParams } from "react-router-dom"
import { useEffect } from "react"
import axios from "axios"

import useProducts from "../../services/useProducts"
import ProductCard from "../../components/ProductCard/ProductCard"

// 🔥 GLOBAL FILTER COMPONENTS
import FilterSidebar from "../../components/Filters/FilterSidebar"
import SortBar from "../../components/Filters/SortBar"

import styles from "./SearchResults.module.css"

export default function SearchResults() {
  const [params] = useSearchParams()

  const query = params.get("q") || ""
  const mode = params.get("mode") || "normal"

  const sort = params.get("sort") || "rating"
  const min_price = params.get("min_price")
  const max_price = params.get("max_price")
  const min_rating = params.get("min_rating")

  const {
    items,
    loading,
    error,
    setItems,
    setLoading,
    setError,
    fetchBySearch
  } = useProducts()

  // 🔍 Trigger search on query / mode change
  useEffect(() => {
    if (!query) return

    // ===============================
    // 🧠 SEMANTIC SEARCH (FAISS)
    // ===============================
    if (mode === "semantic") {
      setLoading(true)
      setError(null)

      axios
        .get("http://127.0.0.1:8000/search/semantic", {
          params: { q: query }
        })
        .then(res => {
          setItems(res.data || [])
        })
        .catch(() => {
          setError("Failed to load semantic search results")
          setItems([])
        })
        .finally(() => setLoading(false))

      return
    }

    // ===============================
    // 🔥 SMART SEARCH (RULE BASED)
    // ===============================
    if (mode === "smart") {
      setLoading(true)
      setError(null)

      axios
        .get("http://127.0.0.1:8000/search/smart-search", {
          params: { q: query }
        })
        .then(res => {
          setItems(res.data?.results || [])
        })
        .catch(() => {
          setError("Failed to load smart search results")
          setItems([])
        })
        .finally(() => setLoading(false))

      return
    }

    // ===============================
    // 🧠 NORMAL SEARCH (EXISTING)
    // ===============================
    fetchBySearch(query, {
      sort,
      min_price,
      max_price,
      min_rating
    })

  }, [query, mode, sort, min_price, max_price, min_rating])

  return (
    <div className={styles.page}>

      {/* LEFT FILTER PANEL */}
      <FilterSidebar disabled={mode !== "normal"} />

      {/* RIGHT RESULTS */}
      <main className={styles.results}>

        {/* HEADER */}
        <div className={styles.header}>
          <h2 className={styles.title}>
            Results for <span>{query}</span>

            {mode === "smart" && (
              <span className={styles.smartTag}> Smart</span>
            )}

            {mode === "semantic" && (
              <span className={styles.smartTag}> AI</span>
            )}
          </h2>

          <SortBar disabled={mode !== "normal"} />
        </div>

        {/* STATES */}
        {loading && (
          <p className={styles.info}>
            Loading products...
          </p>
        )}

        {error && (
          <p className={styles.error}>
            {error}
          </p>
        )}

        {!loading && items.length === 0 && (
          <p className={styles.info}>
            No products found.
          </p>
        )}

        {/* PRODUCTS GRID */}
        {!loading && items.length > 0 && (
          <div className={styles.grid}>
            {items.map((product, i) => {
              const id =
                product.product_id ||
                product.id ||
                i

              return (
                <ProductCard
                  key={id}
                  id={id}
                  title={product.product_name}
                  price={product.actual_price}
                  rating={product.rating}
                  category={product.category}
                  image={product.img_link}
                />
              )
            })}
          </div>
        )}

      </main>
    </div>
  )
}
