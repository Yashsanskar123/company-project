import styles from "./Home.module.css"
import { useNavigate } from "react-router-dom"
import { useState } from "react"

import CategoryCard from "../../components/CategoryCard/CategoryCard"
import ProductCard from "../../components/ProductCard/ProductCard"

import useTopProducts from "../../services/useTopProducts"
import { useParentCategories } from "../../services/useCategories"
import { useAuth } from "../../context/AuthContext"
import { getTimeGreeting } from "../../utils/greetingUtils"
import CategoryGridCard from "../../components/CategoryGridCard/CategoryGridCard"

/* ===============================
   🔹 CATEGORY → SUBCATEGORY MAP
   (NO UI CHANGE YET)
================================ */
const CATEGORY_SUB_MAP = {
  "Electronics": [
    "Mobiles",
    "Laptops",
    "Headphones",
    "Smart Watches"
  ],

  "Fashion": [
    "Men Clothing",
    "Women Clothing",
    "Footwear",
    "Accessories"
  ],

  "Home & Kitchen": [
    "Kitchen & Dining",
    "Home Improvement",
    "Décor",
    "Bedding & Bath"
  ],

  "Books": [
    "Fiction",
    "Non-Fiction",
    "Exam Prep",
    "Comics"
  ],

  "Sports": [
    "Fitness",
    "Cricket",
    "Badminton",
    "Outdoor"
  ],

  "Groceries": [
    "Snacks",
    "Beverages",
    "Staples",
    "Breakfast"
  ],

  "Beauty & Personal Care": [
    "Skincare",
    "Haircare",
    "Makeup",
    "Fragrances"
  ],

  /* 🔥 MISSING ONES — THIS WAS THE ISSUE */

  "Car & Motorbike": [
    "Car Accessories",
    "Bike Accessories",
    "Helmets",
    "Oils & Lubricants"
  ],

  "Health & Personalcare": [
    "Supplements",
    "Medical Devices",
    "Nutrition",
    "Ayurveda"
  ],

  "Homeimprovement": [
    "Tools",
    "Electricals",
    "Plumbing",
    "Hardware"
  ],

  "Musicalinstruments": [
    "Guitars",
    "Keyboards",
    "Drums",
    "Studio Gear"
  ],

  "Officeproducts": [
    "Stationery",
    "Chairs",
    "Desks",
    "Printers"
  ],

  "Computers & Accessories": [
    "Keyboards",
    "Mouse",
    "Monitors",
    "USB Cables"
  ],

  "Toys & Games": [
    "Board Games",
    "Puzzles",
    "Kids Toys",
    "Educational"
  ]
}

export default function Home() {
  const navigate = useNavigate()
  const { user } = useAuth()

  // Products
  const { data, loading, error } = useTopProducts()

  // Parent Categories
  const {
    items: parentCategories,
    loading: catLoading,
    error: catError
  } = useParentCategories()

  const userName =
    user?.name || (user?.email ? user.email.split("@")[0] : "")

  // ⭐ FEATURED LOGIC (SPOTLIGHT)
  const FEATURED_LIMIT = 5
  const featuredMain = data?.[0]
  const featuredRest = data?.slice(1, FEATURED_LIMIT) || []

  return (
    <>
      {/* HERO */}
      <section className={styles.hero}>
        <div className={styles.content}>
          {/* 👋 Time-based Greeting */}
          {user && (
            <p className={styles.greeting}>
              {getTimeGreeting(userName)}
            </p>
          )}

          <h1 className={styles.heroTitle}>
            Smarter Shopping.<br />
            Better Decisions.
          </h1>

          <p className={styles.heroText}>
            Discover products, compare intelligently, and shop with confidence.
            Built to make every purchase simpler and smarter.
          </p>

          <div className={styles.actions}>
            <button
              className={styles.primaryBtn}
              onClick={() => navigate("/products")}
            >
              Explore Products
            </button>
            <button className={styles.secondaryBtn}>
              Learn More
            </button>
          </div>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className={styles.categories}>
        <h2 className={styles.sectionTitle}>
          Shop by Category
        </h2>

        {catLoading && (
          <div className={styles.skeletonGrid}>
            {[...Array(6)].map((_, i) => (
              <div
                key={i}
                className={styles.categorySkeleton}
              />
            ))}
          </div>
        )}

        {catError && <p>{catError}</p>}

        <div className={styles.grid}>
          {!catLoading &&
            parentCategories.map(cat => {
              if (!cat?.name) return null

              const subCategories = CATEGORY_SUB_MAP[cat.name] || []

              return (
                <CategoryGridCard
                  key={cat.name}
                  title={cat.name}
                  subCategories={subCategories}
                  
                  onSubClick={() =>
                    navigate(
                      `/products?parent=${encodeURIComponent(cat.name)}&sub=$encodedURIComponent(sub)}`
                    )
                  }
                />
              )
            })}
        </div>
      </section>

      {/* PRODUCTS – FEATURED SPOTLIGHT */}
      <section className={styles.products}>
        <div className={styles.productsHeader}>
          <h2 className={styles.sectionTitle}>
            Featured Products
          </h2>
        </div>

        {loading && (
          <div className={styles.productGrid}>
            {[...Array(5)].map((_, i) => (
              <div
                key={i}
                className={styles.productSkeleton}
              />
            ))}
          </div>
        )}

        {error && <p>{error}</p>}

        {!loading && featuredMain && (
          <>
            {/* BIG FEATURED PRODUCT */}
            <div className={styles.featuredMain}>
              <ProductCard
                id={
                  featuredMain.product_id ||
                  featuredMain.id ||
                  featuredMain._id
                }
                title={featuredMain.product_name}
                price={
                  featuredMain.discounted_price ??
                  featuredMain.actual_price
                }
                rating={featuredMain.rating}
                category={featuredMain.category}
                image={
                  featuredMain.img_link ||
                  featuredMain.image ||
                  featuredMain.images?.[0] ||
                  featuredMain.images ||
                  ""
                }
              />
              <span className={styles.featuredBadge}>
                ⭐ Editor’s Pick
              </span>
            </div>

            {/* SMALL FEATURED PRODUCTS */}
            <div className={styles.featuredGrid}>
              {featuredRest.map(product => {
                const id =
                  product.product_id ||
                  product.id ||
                  product._id

                return (
                  <ProductCard
                    key={id}
                    id={id}
                    title={product.product_name}
                    price={
                      product.discounted_price ??
                      product.actual_price
                    }
                    rating={product.rating}
                    category={product.category}
                    image={
                      product.img_link ||
                      product.image ||
                      product.images?.[0] ||
                      product.images ||
                      ""
                    }
                  />
                )
              })}
            </div>

            {/* CTA */}
            <div className={styles.viewAllWrap}>
              <button
                className={styles.viewAllBtn}
                onClick={() => navigate("/products")}
              >
                Explore all products →
              </button>
            </div>
          </>
        )}
      </section>

    </>
  )
}
