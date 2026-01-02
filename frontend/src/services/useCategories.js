import { useEffect, useState } from "react"
import { getParentCategories } from "./productApi"

// 🔹 Normalize names to clean duplicates
function normalizeName(name) {
  return name
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim()
}

// ✅ NAMED EXPORT (IMPORTANT)
export function useParentCategories() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    getParentCategories()
      .then(res => {
        const raw = Array.isArray(res.data) ? res.data : []
        const map = {}

        raw.forEach(cat => {
          if (!cat?.name) return

          const key = normalizeName(cat.name)

          if (!map[key]) {
            map[key] = {
              name: cat.name.replace(/\s+/g, " ").trim(),
              count: cat.count || 0
            }
          } else {
            map[key].count += cat.count || 0
          }
        })

        setItems(Object.values(map))
      })
      .catch(() => {
        setError("Failed to load categories")
      })
      .finally(() => setLoading(false))
  }, [])

  return { items, loading, error }
}
