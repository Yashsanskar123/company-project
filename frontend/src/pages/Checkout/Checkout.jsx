import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { useCart } from "../../context/CartContext"
import { useAuth } from "../../context/AuthContext"
import styles from "./Checkout.module.css"
import { createOrder } from "../../services/ordersApi"


export default function Checkout() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const { cartItems, clearCart } = useCart()

  const [paymentMethod, setPaymentMethod] = useState("card")
  const [showRazorpay, setShowRazorpay] = useState(false)

  // 🔐 AUTH GUARD
  useEffect(() => {
    if (!user) {
      navigate("/auth")
    }
  }, [user, navigate])

  if (!user) {
    return null // redirect ho raha hai
  }

  const total = cartItems.reduce(
    (sum, item) => sum + item.price * item.qty,
    0
  )

  return (
    <>
      <div className={styles.layout}>
        {/* LEFT */}
        <div className={styles.form}>
          <h1>Checkout</h1>

          {/* SHIPPING */}
          <section>
            <h2>Shipping Address</h2>
            <input placeholder="Full Name" />
            <input placeholder="Address" />
            <input placeholder="City" />
            <input placeholder="Pincode" />
          </section>

          {/* PAYMENT */}
          <section className={styles.paymentSection}>
            <h2>Payment</h2>

            <div className={styles.paymentOptions}>
              <button
                className={`${styles.paymentOption} ${
                  paymentMethod === "card" ? styles.active : ""
                }`}
                onClick={() => setPaymentMethod("card")}
              >
                💳 Card
              </button>

              <button
                className={`${styles.paymentOption} ${
                  paymentMethod === "upi" ? styles.active : ""
                }`}
                onClick={() => setPaymentMethod("upi")}
              >
                📱 UPI
              </button>

              <button
                className={`${styles.paymentOption} ${
                  paymentMethod === "cod" ? styles.active : ""
                }`}
                onClick={() => setPaymentMethod("cod")}
              >
                🚚 COD
              </button>
            </div>

            {paymentMethod === "card" && (
              <div className={styles.cardBox}>
                <input placeholder="Card Number" />
                <div className={styles.cardRow}>
                  <input placeholder="MM / YY" />
                  <input placeholder="CVV" />
                </div>
              </div>
            )}

            {paymentMethod !== "card" && (
              <div className={styles.comingSoon}>
                This payment method will be available soon.
              </div>
            )}
          </section>

          <button
            className={styles.placeOrder}
            onClick={() => setShowRazorpay(true)}
          >
            Place Order
          </button>
        </div>

        {/* RIGHT */}
        <aside className={styles.summary}>
          <h2>Order Summary</h2>

          {cartItems.map(item => (
            <div key={item.id} className={styles.row}>
              <span>
                {item.title} × {item.qty}
              </span>
              <span>₹{item.price * item.qty}</span>
            </div>
          ))}

          <div className={styles.total}>
            <strong>Total</strong>
            <strong>₹{total}</strong>
          </div>
        </aside>
      </div>

      {/* ===============================
          FAKE RAZORPAY MODAL
      =============================== */}
      {showRazorpay && (
        <div className={styles.overlay}>
          <div className={styles.razorpayModal}>
            <div className={styles.razorHeader}>
              ⚡ Razorpay
            </div>

            <div className={styles.razorBody}>
              <p className={styles.payTo}>
                Paying <strong>Smart Shop</strong>
              </p>

              <h2 className={styles.amount}>₹{total}</h2>

              <button
                className={styles.payNow}
                onClick={() => {
                  clearCart()
                  setShowRazorpay(false)
                  //navigate("/order-success")
                  navigate("/order-success", {state: {orderPlaced: true}})
                }}
              >
                Pay Now
              </button>

              <button
                className={styles.cancel}
                onClick={() => setShowRazorpay(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
