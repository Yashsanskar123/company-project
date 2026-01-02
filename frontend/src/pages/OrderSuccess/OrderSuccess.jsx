import { useNavigate } from "react-router-dom"
import styles from "./OrderSuccess.module.css"

export default function OrderSuccess() {
  const navigate = useNavigate()

  return (
    <div className={styles.wrapper}>
      <div className={styles.card}>
        <div className={styles.icon}>✓</div>

        <h1>Order Placed Successfully</h1>

        <p className={styles.message}>
          Thank you for your purchase. Your order has been confirmed and is
          being processed.
        </p>

        <div className={styles.infoBox}>
          <div className={styles.row}>
            <span>Order Status</span>
            <span className={styles.success}>Confirmed</span>
          </div>

          <div className={styles.row}>
            <span>Payment</span>
            <span>Completed</span>
          </div>

          <div className={styles.row}>
            <span>Estimated Delivery</span>
            <span>3–5 Business Days</span>
          </div>
        </div>

        <div className={styles.actions}>
          <button
            className={styles.primary}
            onClick={() => navigate("/products")}
          >
            Continue Shopping
          </button>

          <button
            className={styles.secondary}
            onClick={() => navigate("/")}
          >
            Go to Home
          </button>
        </div>
      </div>
    </div>
  )
}
