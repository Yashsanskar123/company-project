import { useEffect, useState } from "react"
import { useSearchParams, useNavigate } from "react-router-dom"

import styles from "./Products.module.css"
import ProductCard from "../../components/ProductCard/ProductCard"
import CategoryCard from "../../components/CategoryCard/CategoryCard"

import useProducts from "../../services/useProducts"
import { getTopProducts } from "../../services/productApi"

import {
  PRODUCT_MOODS,
  scoreProductForMood
} from "../../utils/productMoods"

import { useAuth } from "../../context/AuthContext"


/* =====================================================
   🔥 PRODUCT CATALOGUES (NEW – SAFE ADD)
===================================================== */

const PRODUCT_CATALOGUES = [
  {
    name: "Top Rated",
    ctaText: "View top rated",
    query: { min_rating: 4 },
    catalogues: [
      { label: "Mobiles", image: "/Categories/electronics/1.jpg" },
      { label: "Headphones", image: "/Categories/electronics/2.jpg" },
      { label: "Laptops", image: "/Categories/electronics/3.jpg" },
      { label: "Accessories", image: "/Categories/electronics/4.jpg" }
    ]
  },
  {
    name: "Best Deals",
    ctaText: "View best deals",
    query: { sort: "price_asc" },
    catalogues: [
      { label: "Under ₹999", image: "/Categories/deals/1.jpg" },
      { label: "Under ₹1999", image: "/Categories/deals/2.avif" },
      { label: "Daily offers", image: "/Categories/deals/3.webp" },
      { label: "Clearance", image: "/Categories/deals/4.webp" }
    ]
  },
  {
    name: "Under ₹999",
    ctaText: "Shop under ₹999",
    query: { min_price: 0, max_price: 999 },
    catalogues: [
      { label: "Books", image: "/Categories/books/1.jpg" },
      { label: "Home items", image: "/Categories/groceries/2.jpg" },
      { label: "Office Products", image: "/Categories/office-products/3.jpg" },
      { label: "Clothing", image: "/Categories/fashion/4.jpg" }
    ]
  },
  {
    name: "Refresh your Space",
    ctaText: "Explore for Home",
    query: { parent: "Home & Kitchen" },
    catalogues: [
      { label: "Dining", image: "/Categories/home-kitchen/1.jpg" },
      { label: "Decor", image: "/Categories/home-kitchen/2.jpg" },
      { label: "Home", image: "/Categories/home-improvement/4.jpg" },
      { label: "Groceries", image: "/Categories/groceries/3.jpg" }
    ]
  },
  {
    name: "Style & Beauty Picks",
    ctaText: "Explore fashion",
    query: { parent: "Fashion" },
    catalogues: [
      { label: "Men Clothing", image: "/Categories/fashion/1.jpg" },
      { label: "Women Clothing", image: "/Categories/fashion/2.jpg" },
      { label: "Footwear", image: "/Categories/fashion/3.jpg" },
      { label: "Accessories", image: "/Categories/fashion/4.jpg" }
    ]
  },
  {
    name: "Sports & Fitness",
    ctaText: "Explore sports",
    query: { parent: "Sports" },
    catalogues: [
      { label: "Fitness", image: "/Categories/sports/1.jpg" },
      { label: "Cricket", image: "/Categories/sports/2.jpg" },
      { label: "Badminton", image: "/Categories/sports/3.jpg" },
      { label: "Outdoor", image: "/Categories/sports/4.jpg" }
    ]
  }
]

export default function Products() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const searchQuery = params.get("search")
  const searchMode = params.get("mode")


  const {
    items,
    loading,
    error,
    fetchBySearch,
    fetchBySmartSearch,
    fetchByCategory,
    fetchByParent,
    setItems,
    setLoading,
    setError
  } = useProducts()

  const [search, setSearch] = useState("")
  const [activeMood, setActiveMood] = useState(null)

  const parent = params.get("parent")
  const categoryId = params.get("category")
  const isCatalogueMode = params.get("mode") === "catalogue"

  const userName =
    user?.name || (user?.email ? user.email.split("@")[0] : "there")

  /* =====================================================
     DATA LOADING
  ===================================================== */

  useEffect(() => {
  console.log("🔥 PRODUCTS PAGE EFFECT", {
    searchQuery,
    parent,
    categoryId
  })

  if (searchQuery) {
    const smartKeywords = /(under|below|above|less|more|rating|star|top)/i
    const isSmart = smartKeywords.test(searchQuery)

    console.log(
      isSmart ? "🧠 SMART SEARCH" : "🔍 NORMAL SEARCH"
    )

    if (isSmart) {
      fetchBySmartSearch(searchQuery)
    } else {
      fetchBySearch(searchQuery)
    }
    return
  }

  if (parent) {
    fetchByParent(decodeURIComponent(parent))
    return
  }

  if (categoryId) {
    fetchByCategory(categoryId)
    return
  }

  if (activeMood) {
    loadBaseProducts()
  }
}, [searchQuery, parent, categoryId, activeMood])


  const loadBaseProducts = async () => {
    setLoading(true)
    setError(null)

    try {
      const res = await getTopProducts()
      setItems(Array.isArray(res.data) ? res.data : [])
    } catch {
      setError("Failed to load products")
    } finally {
      setLoading(false)
    }
  }

  /* =====================================================
     SEARCH
  ===================================================== */

  const handleSearch = (e) => {
    const value = e.target.value
    console.log("Search Typed:", value)
    setSearch(value)

    if (!value.trim()) return

    const smartKeywords =  /(under|below|above|less|more|rating|star|top)/i
    const mode = smartKeywords.test(value) ? "smart" : "normal"
    console.log("➡️ NAVIGATING TO:", `/products?search=${value}&mode=${mode}`)
    navigate(
      `/products?search=${encodeURIComponent(value)}&mode=${mode}`
    )
    
  }

  /* =====================================================
     DISCOVERY MODE (CATALOGUES + MOODS)
  ===================================================== */

  if (!parent && !categoryId && !activeMood && !isCatalogueMode) {
    return (
      <section className={styles.discovery}>
        <h1>
          {user
            ? `${userName}, explore products your way`
            : "Explore Products"}
        </h1>

        <p className={styles.subtitle}>
          Discover products based on what you need
        </p>

        {/* 🔥 CATALOGUES */}
        <div className={styles.catalogueGrid}>
          {PRODUCT_CATALOGUES.map(cat => (
            <CategoryCard
              key={cat.name}
              name={cat.name}
              catalogues={cat.catalogues}
              ctaText={cat.ctaText}
              onClick={() => {
                const p = new URLSearchParams(cat.query)
                p.set("mode", "catalogue")
                navigate(`/products?${p.toString()}`)
              }}
            />
          ))}
        </div>

        {/* 🎯 MOODS (UNCHANGED)
        <div className={styles.intentGrid}>
          {Object.entries(PRODUCT_MOODS).map(([key, mood]) => (
            <div
              key={key}
              className={styles.intentCard}
              onClick={() => setActiveMood(key)}
            >
              {mood.label}
            </div>
          ))}
        </div> */}
      </section>
    )
  }

  /* =====================================================
     MOOD FILTERING
  ===================================================== */

  const minPrice = Number(params.get("min_price")) || 0
  const maxPrice = Number(params.get("max_price")) || Infinity
  const minRating = Number(params.get("min_rating")) || 0
  const sort = params.get("sort")
  let visibleProducts = activeMood
    ? items
        .map(p => ({
          product: p,
          score: scoreProductForMood(p, activeMood)
        }))
        .filter(p => p.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, 12)
        .map(p => p.product)
    : [...items]
  
    visibleProducts = visibleProducts.filter(p => {
      const price = p.discounted_price ?? p.actual_price ?? p.price ?? 0
      return price >= minPrice && price <= maxPrice
    })

    visibleProducts = visibleProducts.filter(
      p => (p.rating ?? 0) >= minRating
    )

    if (sort === "price_asc") {
      visibleProducts.sort(
        (a,b) =>
        (a.actual_price ?? 0) - (b.actual_price ?? 0)
      )
    }



  /* =====================================================
     MOOD COPY
  ===================================================== */

  const moodCopy = {
    deals: {
      title: "Deals worth grabbing",
      hint: "Great value picks"
    },
    topRated: {
      title: "Top rated favourites",
      hint: "Highly rated by shoppers"
    },
    work: {
      title: "Get more done",
      hint: "Built for focus & productivity"
    },
    gaming: {
      title: "Play. Relax. Repeat.",
      hint: "Entertainment & gaming essentials"
    },
    home: {
      title: "Everyday home must-haves",
      hint: "Comfort for daily life"
    }
  }

  const activeMoodCopy = moodCopy[activeMood]

  /* =====================================================
     PRODUCT LIST MODE
  ===================================================== */

  return (
    <section className={styles.productsPage}>
      <div className={styles.header}>
        <h1>
          {activeMood
            ? activeMoodCopy?.title || PRODUCT_MOODS[activeMood].label
            : user
            ? `Products curated for you, ${userName}`
            : "Products"}
        </h1>

        {activeMood && (
          <button
            className={styles.backBtn}
            onClick={() => setActiveMood(null)}
          >
            ← Back to Explore
          </button>
        )}
      </div>

      {activeMood && (
        <p className={styles.moodHint}>
          {activeMoodCopy?.hint ||
            "Showing products that best match this category"}
        </p>
      )}

      <input
        type="text"
        placeholder="Search products..."
        value={searchQuery || ""}
        //onChange={handleSearch}
        className={styles.search}
        readOnly
      />

      {loading && <p>Loading products...</p>}
      {error && <p>{error}</p>}

      {!loading && visibleProducts.length === 0 && (
        <p>
          {user
            ? `${userName}, we couldn’t find products for this. Try something else.`
            : "No products found."}
        </p>
      )}

      {!loading && (
        <div className={styles.grid}>
          {visibleProducts.map((product, index) => {
            const id =
              product.product_id ||
              product.id ||
              product._id ||
              index

            return (
              <ProductCard
                key={id}
                id={id}
                title={
                  product.product_name ||
                  product.title ||
                  "Unnamed Product"
                }
                price={
                  product.discounted_price ??
                  product.actual_price ??
                  product.price ??
                  0
                }
                rating={product.rating ?? "N/A"}
                category={product.category ?? ""}
                image={product.img_link || product.image || ""}
              />
            )
          })}
        </div>
      )}
    </section>
  )
}
