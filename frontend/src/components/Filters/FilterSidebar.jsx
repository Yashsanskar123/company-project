import { useSearchParams } from "react-router-dom"
import styles from "./Filters.module.css"

export default function FilterSidebar() {
  const [params, setParams] = useSearchParams()

  const minPrice = params.get("min_price") || 0
  const maxPrice = params.get("max_price") || 50000

  const applyPriceFilter = (min, max) => {
    const newParams = new URLSearchParams(params)
    newParams.set("min_price", min)
    newParams.set("max_price", max)
    setParams(newParams)
  }

  return (
    <aside className={styles.filters}>
      <h3 className={styles.filterTitle}>Filters</h3>

      {/* PRICE RANGE – WORKING */}
      <div className={styles.filterBlock}>
        <p className={styles.filterLabel}>Price Range</p>

        <div className={styles.priceValues}>
          <span>₹{minPrice}</span>
          <span>₹{maxPrice}</span>
        </div>

        <input
          type="range"
          min="0"
          max="50000"
          step="500"
          value={minPrice}
          onChange={(e) =>
            applyPriceFilter(e.target.value, maxPrice)
          }
        />

        <input
          type="range"
          min="0"
          max="50000"
          step="500"
          value={maxPrice}
          onChange={(e) =>
            applyPriceFilter(minPrice, e.target.value)
          }
        />
      </div>

      {/* RATING – WORKING */}
      <div className={styles.filterBlock}>
        <p className={styles.filterLabel}>Customer Rating</p>

        {[4, 3, 2].map(r => (
          <label key={r} className={styles.checkbox}>
            <input
              type="radio"
              name="rating"
              onChange={() => {
                const newParams = new URLSearchParams(params)
                newParams.set("min_rating", r)
                setParams(newParams)
              }}
            />
            {r}★ & above
          </label>
        ))}
      </div>

      {/* BRAND – DUMMY (UI ONLY) */}
      <div className={styles.filterBlock}>
        <p className={styles.filterLabel}>Brand</p>

        {["Apple", "Samsung", "Sony", "HP", "Dell"].map(brand => (
          <label key={brand} className={styles.checkbox}>
            <input type="checkbox" disabled />
            {brand}
          </label>
        ))}
      </div>

      {/* DISCOUNT – DUMMY (UI ONLY) */}
      <div className={styles.filterBlock}>
        <p className={styles.filterLabel}>Discount</p>

        {["10% or more", "25% or more", "50% or more"].map(d => (
          <label key={d} className={styles.checkbox}>
            <input type="checkbox" disabled />
            {d}
          </label>
        ))}
      </div>

      {/* AVAILABILITY – DUMMY (UI ONLY) */}
      <div className={styles.filterBlock}>
        <p className={styles.filterLabel}>Availability</p>

        <label className={styles.checkbox}>
          <input type="checkbox" disabled />
          In stock
        </label>
      </div>

      {/* CLEAR */}
      <button
        className={styles.clearBtn}
        onClick={() => setParams({ q: params.get("q") })}
      >
        Clear all filters
      </button>
    </aside>
  )
}
