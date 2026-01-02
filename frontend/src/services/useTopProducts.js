import { useEffect, useState } from "react"
import { getTopProducts } from "./productApi"

export default function useTopProducts() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let mounted = true

    getTopProducts()
      .then(res => {
        if (mounted) setData(res.data)
      })
      .catch(err => {
        if (mounted) setError("Failed to load products")
      })
      .finally(() => {
        if (mounted) setLoading(false)
      })

    return () => {
      mounted = false
    }
  }, [])

  return { data, loading, error }
}
