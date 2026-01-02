import { useEffect, useState } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { getProductById } from "../../services/productApi"
import { useCart } from "../../context/CartContext"
import axios from "axios"
import styles from "./ProductDetails.module.css"
import Reviews from "../../components/Reviews/Reviews"

export default function ProductDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { addToCart } = useCart()

  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // FBT state
  const [fbtData, setFbtData] = useState(null)
  const [fbtLoading, setFbtLoading] = useState(true)

  // =====================
  // FETCH PRODUCT
  // =====================
  useEffect(() => {
    setLoading(true)
    setError(null)

    getProductById(id)
      .then(res => {
        setProduct(res.data)
      })
      .catch(() => {
        setError("Failed to load product")
      })
      .finally(() => {
        setLoading(false)
      })
  }, [id])

  // =====================
  // FETCH FBT / FALLBACK
  // =====================
  useEffect(() => {
    if (!id) return

    setFbtLoading(true)

    axios
      .get(`http://localhost:8000/ml/frequently-bought/${id}`)
      .then(res => {
        setFbtData(res.data)
      })
      .catch(() => {
        setFbtData(null)
      })
      .finally(() => {
        setFbtLoading(false)
      })
  }, [id])

  if (loading) return <p>Loading product...</p>
  if (error) return <p>{error}</p>
  if (!product) return <p>Product not found</p>

  return (
    <div className={styles.wrapper}>
      {/* BACK */}
      <button
        className={styles.back}
        onClick={() => navigate(-1)}
      >
        ← Back
      </button>

      {/* =====================
         PRODUCT DETAILS
      ====================== */}
      <div className={styles.content}>
        <div className={styles.image}>
          <img
            src={product.img_link}
            alt={product.product_name}
          />
        </div>

        <div className={styles.details}>
          <span className={styles.category}>
            {product.category}
          </span>

          <h1>{product.product_name}</h1>

          <p className={styles.rating}>
            ⭐ {product.rating}
          </p>

          <h2 className={styles.price}>
            ₹{product.discounted_price ?? product.actual_price}
          </h2>

          <button
            className={styles.addBtn}
            onClick={() =>
              addToCart({
                id: product.product_id,
                title: product.product_name,
                price:
                  product.discounted_price ??
                  product.actual_price,
                rating: product.rating,
                category: product.category,
                image: product.img_link
              })
            }
          >
            Add to Cart
          </button>
        </div>
      </div>

      {/* =====================
         REVIEWS SECTION
      ====================== */}
      <Reviews productId={product.product_id} />

      {/* =====================
         FBT / POPULAR SECTION
      ====================== */}
      {!fbtLoading &&
        fbtData &&
        fbtData.items &&
        fbtData.items.length > 0 && (
          <div className={styles.fbtSection}>
            <div className={styles.fbtHeader}>
              <h3>
                {fbtData.source === "ml"
                  ? "Frequently Bought Together"
                  : "Popular in this category"}
              </h3>

              <span className={styles.badge}>
                {fbtData.source === "ml"
                  ? "🤖 AI Pick"
                  : "⭐ Popular"}
              </span>
            </div>

            <div
              className={`${styles.fbtGrid} ${
                fbtData.items.length === 1
                  ? styles.singleItem
                  : ""
              }`}
            >
              {fbtData.items.map(item => (
                <div
                  key={item.product_id}
                  className={`${styles.fbtCard} ${
                    fbtData.source === "ml"
                      ? styles.mlCard
                      : ""
                  }`}
                  onClick={() =>
                    navigate(
                      `/products/${item.product_id}`
                    )
                  }
                >
                  <img
                    src={
                      item.img_link ||
                      "https://placehold.co/300x300"
                    }
                    alt={item.product_name}
                  />

                  <p className={styles.fbtName}>
                    {item.product_name}
                  </p>

                  <div className={styles.fbtPrice}>
                    <span className={styles.price}>
                      ₹
                      {item.discounted_price ??
                        item.actual_price}
                    </span>

                    {item.discounted_price &&
                      item.actual_price &&
                      item.discounted_price !==
                        item.actual_price && (
                        <span className={styles.mrp}>
                          ₹{item.actual_price}
                        </span>
                      )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
    </div>
  )
}
