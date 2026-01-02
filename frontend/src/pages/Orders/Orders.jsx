import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { getMyOrders } from "../../services/ordersApi"
import styles from "./Orders.module.css"
import { useLocation } from "react-router-dom"

export default function Orders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    const token = localStorage.getItem("token")

    if (!token) {
      setError("Please login to view your orders")
      setLoading(false)
      return
    }

    

    getMyOrders(token)
      .then(res => {
        setOrders(Array.isArray(res.data) ? res.data : [])
      })
      .catch(() => setError("Failed to load orders"))
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return <p className={styles.state}>Loading orders...</p>
  }

  if (error) {
    return <p className={styles.state}>{error}</p>
  }

  const totalSpend = orders.reduce(
    (sum, order) => sum + order.total_amount,
    0
  )

  return (
    <div className={styles.wrapper}>
      {/* Page Header */}
      <h1>My Orders</h1>
      <p className={styles.subtitle}>
        Track your purchases and order history
      </p>

      {/* Orders Summary */}
      <div className={styles.summary}>
        <div>
          <span>Total Orders</span>
          <strong>{orders.length}</strong>
        </div>

        <div>
          <span>Total Spend</span>
          <strong>₹{totalSpend}</strong>
        </div>

        <div>
          <span>Last Order</span>
          <strong>
            {orders[0]
              ? new Date(orders[0].created_at).toLocaleDateString()
              : "—"}
          </strong>
        </div>
      </div>

      {/* Empty State */}
      {orders.length === 0 && (
        <p className={styles.state}>No orders yet</p>
      )}

      {/* Orders List (Amazon-style) */}
      {orders.map(order => (
        <div key={order.order_id} className={styles.orderCard}>
          {/* Header */}
          <div className={styles.orderHeader}>
            <div>
              <span>ORDER PLACED</span>
              <strong>
                {new Date(order.created_at).toLocaleDateString()}
              </strong>
            </div>

            <div>
              <span>TOTAL</span>
              <strong>₹{order.total_amount}</strong>
            </div>

            <div>
              <span>ORDER #</span>
              <strong>{order.order_id}</strong>
            </div>

            <button
              className={styles.detailsBtn}
              onClick={() =>
                navigate(`/orders/${order.order_id}`)
              }
            >
              View order details
            </button>
          </div>

          {/* Body */}
          <div className={styles.orderBody}>
            <div>
              <h3>
                {order.status === "DELIVERED"
                  ? "Delivered"
                  : "Order placed"}
              </h3>

              <p>{order.total_items} item(s)</p>
            </div>

            <div className={styles.actions}>
              <button className={styles.secondary}>
                Buy it again
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
