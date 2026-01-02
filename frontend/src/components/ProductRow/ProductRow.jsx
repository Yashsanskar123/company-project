import styles from "./ProductRow.module.css"
import { useNavigate } from "react-router-dom"
import {
  ImageIcon,
  Package,
  ShoppingBag,
  Box
} from "lucide-react"

export default function ProductRow({ title, products }) {
  const navigate = useNavigate()

  const safeProducts = Array.isArray(products)
    ? products
    : products?.data && Array.isArray(products.data)
    ? products.data
    : []

  if (safeProducts.length === 0) return null

  const icons = [ImageIcon, Package, ShoppingBag, Box]

  return (
    <section className={styles.section}>
      <div className={styles.header}>
        <h3>{title}</h3>
      </div>

      <div className={styles.list}>
        {safeProducts.slice(0, 12).map((product, index) => {
          const Icon = icons[index % icons.length]

          // 🔥 ID RESOLUTION (IMPORTANT)
          const productId =
            product.product_id ||
            product.id ||
            product.asin

          if (!productId) return null

          const imageSrc =
            product.img_link ||
            product.image ||
            product.images?.[0]

          return (
            <div
              key={productId}
              className={styles.card}
              onClick={() => navigate(`/products/${productId}`)}
            >
              {imageSrc ? (
                <img
                  src={imageSrc}
                  alt={product.product_name}
                  loading="lazy"
                />
              ) : (
                <div className={styles.iconPlaceholder}>
                  <Icon size={40} />
                </div>
              )}

              <p className={styles.name}>
                {product.product_name}
              </p>

              <span className={styles.price}>
                ₹{product.price}
              </span>
            </div>
          )
        })}
      </div>
    </section>
  )
}
