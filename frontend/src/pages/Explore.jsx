import { useEffect, useState } from "react"
import axios from "axios"
import ProductRow from "../components/ProductRow/ProductRow"
import "./Explore.css"

export default function Explore() {
  const [topProducts, setTopProducts] = useState([])
  const [electronics, setElectronics] = useState([])
  const [smartPicks, setSmartPicks] = useState([])

  // 💸 BUDGET FRIENDLY (MULTI-CATEGORY)
  const budgetPicks = [
    { product_id: "budget-shoe-1", product_name: "Men's Casual Running Shoes", price: 899 },
    { product_id: "budget-shoe-2", product_name: "Women's Lightweight Sneakers", price: 799 },

    { product_id: "budget-cloth-1", product_name: "Cotton Graphic T-Shirt", price: 499 },
    { product_id: "budget-cloth-2", product_name: "Men's Slim Fit Casual Shirt", price: 899 },

    { product_id: "budget-home-1", product_name: "Non-Stick Frying Pan", price: 999 },
    { product_id: "budget-home-2", product_name: "Stainless Steel Water Bottle", price: 349 },

    { product_id: "budget-fit-1", product_name: "Resistance Workout Bands Set", price: 599 },
    { product_id: "budget-fit-2", product_name: "Skipping Rope with Counter", price: 299 },

    { product_id: "budget-acc-1", product_name: "Unisex Sports Cap", price: 399 },
    { product_id: "budget-acc-2", product_name: "Leather Wallet for Men", price: 699 }
  ]

  // ⭐ HIGH RATED (TRUSTED PICKS – DIFFERENT CATEGORIES)
  const highRated = [
    { product_id: "rated-elec-1", product_name: "Noise Cancelling Headphones", price: 3499 },
    { product_id: "rated-elec-2", product_name: "Mechanical Gaming Keyboard", price: 4599 },

    { product_id: "rated-home-1", product_name: "Electric Kettle with Auto Cut-Off", price: 2299 },
    { product_id: "rated-home-2", product_name: "Air Tight Kitchen Storage Containers Set", price: 1899 },

    { product_id: "rated-fit-1", product_name: "Adjustable Dumbbells Pair", price: 4999 },
    { product_id: "rated-fit-2", product_name: "Smart Fitness Band", price: 3999 },

    { product_id: "rated-life-1", product_name: "Ergonomic Office Chair Cushion", price: 2799 },
    { product_id: "rated-life-2", product_name: "Premium Laptop Backpack", price: 3299 }
  ]

  useEffect(() => {
    // 🔥 Top Products
    axios
      .get("http://127.0.0.1:8000/products/top")
      .then(res => {
        const data = Array.isArray(res.data) ? res.data : []
        setTopProducts(data)
        setSmartPicks(data.slice(5, 15))
      })
      .catch(() => {
        setTopProducts([])
        setSmartPicks([])
      })

    // 📱 Electronics Picks
    axios
      .get("http://127.0.0.1:8000/products/by-parent/Electronics")
      .then(res =>
        setElectronics(Array.isArray(res.data) ? res.data : [])
      )
      .catch(() => setElectronics([]))
  }, [])

  return (
    <div className="explorePage">
      {/* HERO */}
      <div className="exploreHero">
        <h1>Explore</h1>
        <p>
          Discover trending products, budget deals, top rated essentials and
          smart picks across categories
        </p>
      </div>

      {/* SECTIONS */}
      <ProductRow title="🔥 Top Products" products={topProducts} />

      <ProductRow title="📱 Electronics Picks" products={electronics} />

      <ProductRow title="💸 Budget Friendly Finds" products={budgetPicks} />

      <ProductRow title="⭐ High Rated & Trusted" products={highRated} />

      <ProductRow title="🧠 Smart Picks For You" products={smartPicks} />
    </div>
  )
}
