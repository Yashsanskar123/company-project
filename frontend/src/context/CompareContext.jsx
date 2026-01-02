import { createContext, useContext, useState } from "react"

const CompareContext = createContext()

export function CompareProvider({ children }) {
  const [compareItems, setCompareItems] = useState([])

  // ➕ Add / remove product for comparison
  const toggleCompare = (product) => {
    setCompareItems(prev => {
      const exists = prev.find(p => p.id === product.id)

      // ❌ remove if already selected
      if (exists) {
        return prev.filter(p => p.id !== product.id)
      }

      // ⚠️ allow only 2 products
      if (prev.length >= 2) {
        alert("You can compare only 2 products")
        return prev
      }

      // ✅ add product
      return [...prev, product]
    })
  }

  // 🔍 check if product is selected
  const isCompared = (id) => {
    return compareItems.some(p => p.id === id)
  }

  // 🧹 clear comparison
  const clearCompare = () => setCompareItems([])

  return (
    <CompareContext.Provider
      value={{
        compareItems,
        toggleCompare,
        isCompared,
        clearCompare
      }}
    >
      {children}
    </CompareContext.Provider>
  )
}

// 🪝 Hook
export const useCompare = () => useContext(CompareContext)
