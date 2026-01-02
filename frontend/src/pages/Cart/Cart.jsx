import { useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { useCart } from "../../context/CartContext"
import { useAuth } from "../../context/AuthContext"
import styles from "./Cart.module.css"

export default function Cart() {
  const navigate = useNavigate()
  const { user } = useAuth()

  const {
    cartItems,
    increaseQty,
    decreaseQty,
    removeItem
  } = useCart()

  // 🔐 AUTH GUARD
  useEffect(() => {
    if (!user) {
      navigate("/auth")
    }
  }, [user, navigate])

  if (!user) {
    return null // redirect ho raha hai, blank render safe
  }

  if (cartItems.length === 0) {
    return (
      <div className={styles.empty}>
        <h1>Your cart is empty</h1>
        <p>Add items to get started</p>
        <button
          className={styles.cta}
          onClick={() => navigate("/products")}
        >
          Browse Products
        </button>
      </div>
    )
  }

  const total = cartItems.reduce(
    (sum, item) => sum + item.price * item.qty,
    0
  )

  return (
    <div className={styles.layout}>
      {/* Items */}
      <div className={styles.list}>
        <h1>Your Cart</h1>

        {cartItems.map(item => (
          <div key={item.id} className={styles.item}>
            <div className={styles.info}>
              <h3>{item.title}</h3>
              <p>₹{item.price}</p>
            </div>

            <div className={styles.controls}>
              <button onClick={() => decreaseQty(item.id)}>-</button>
              <span>{item.qty}</span>
              <button onClick={() => increaseQty(item.id)}>+</button>
            </div>

            <button
              className={styles.remove}
              onClick={() => removeItem(item.id)}
            >
              Remove
            </button>
          </div>
        ))}
      </div>

      {/* Summary */}
      <aside className={styles.summary}>
        <h2>Order Summary</h2>

        <div className={styles.row}>
          <span>Items</span>
          <span>{cartItems.length}</span>
        </div>

        <div className={styles.row}>
          <span>Subtotal</span>
          <span>₹{total}</span>
        </div>

        <button
          className={styles.checkout}
          onClick={() => navigate("/checkout")}
        >
          Proceed to Checkout
        </button>
      </aside>
    </div>
  )
}
