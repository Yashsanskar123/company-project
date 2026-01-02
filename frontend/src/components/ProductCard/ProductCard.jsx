import { useNavigate } from "react-router-dom"
import { useCart } from "../../context/CartContext"
import { useState } from "react"
import SafeImage from "../SafeImage/SafeImage"
import styles from "./ProductCard.module.css"
import { useCompare } from "../../context/CompareContext"

export default function ProductCard({
  id,
  title,
  price,
  rating,
  category,
  image,
  score,        // ⭐ optional (semantic score)
  reason        // ⭐ optional (backend explanation later)
}) {
  const navigate = useNavigate()
  const { addToCart } = useCart()
  const [showWhy, setShowWhy] = useState(false)
  const { toggleCompare, isCompared } = useCompare()

  // 🚫 SAFETY: agar id hi nahi hai to card render mat karo
  if (!id) return null

  return (
    <div
      className={styles.card}
      onClick={() => navigate(`/products/${id}`)}
    >

      {/* 🔁 COMPARE CHECKBOX (SAFE ADD) */}
      <div
        className={styles.compareBox}
        onClick={(e) => e.stopPropagation()}
      >
        <input
          type="checkbox"
          checked={isCompared(id)}
          onChange={() =>
            toggleCompare({
              id,
              title,
              price,
              rating,
              category,
              image
            })
          }
        />
        <span>Compare</span>
      </div>

      {/* IMAGE */}
      <div className={styles.imageWrapper}>
        <SafeImage
          src={image}
          alt={title || "Product"}
        />
      </div>

      <div className={styles.info}>
        {category && (
          <span className={styles.category}>
            {category}
          </span>
        )}

        <h3 className={styles.title}>
          {title || "Unnamed Product"}
        </h3>

        <div className={styles.meta}>
          <span className={styles.price}>
            ₹{price ?? "—"}
          </span>

          {rating !== undefined && rating !== null && (
            <span className={styles.rating}>
              ⭐ {rating}
            </span>
          )}
        </div>

        {/* ✅ WHY THIS PRODUCT */}
        <button
          className={styles.whyBtn}
          onClick={(e) => {
            e.stopPropagation()
            setShowWhy(prev => !prev)
          }}
        >
          Why this product?
        </button>

        {showWhy && (
          <div className={styles.whyBox}>
            <ul>
              <li>Matches your search intent</li>

              {typeof rating === "number" && rating >= 4 && (
                <li>Highly rated by users</li>
              )}

              {typeof price === "number" && price < 15000 && (
                <li>Affordable price in this category</li>
              )}

              {score && (
                <li>Strong semantic relevance</li>
              )}

              {reason && (
                <li>{reason}</li>
              )}
            </ul>
          </div>
        )}

        <button
          className={styles.cta}
          onClick={(e) => {
            e.stopPropagation()
            addToCart({
              id,
              title,
              price,
              rating,
              category,
              image
            })
          }}
        >
          Add to Cart
        </button>
      </div>
    </div>
  )
}
