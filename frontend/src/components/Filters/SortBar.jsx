import { useSearchParams } from "react-router-dom"
import styles from "./Filters.module.css"

export default function SortBar() {
  const [params, setParams] = useSearchParams()
  const currentSort = params.get("sort") || "relevance"

  const handleSortChange = (e) => {
    const newParams = new URLSearchParams(params)
    newParams.set("sort", e.target.value)
    setParams(newParams)
  }

  return (
    <div className={styles.sortBar}>
      <span>Sort by</span>
      <select value={currentSort} onChange={handleSortChange}>
        <option value="relevance">Relevance</option>
        <option value="price_asc">Price: Low to High</option>
        <option value="price_desc">Price: High to Low</option>
        <option value="rating_desc">Customer Rating</option>
      </select>
    </div>
  )
}
