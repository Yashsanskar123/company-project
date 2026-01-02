import { useEffect, useState } from "react"
import { useParams, useNavigate } from "react-router-dom"
import axios from "axios"
import { getOrderById } from "../services/ordersApi"
import styles from "./OrderDetails.module.css"

export default function OrderDetails() {
  const { orderId } = useParams()
  const navigate = useNavigate()

  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // ✅ RETURN STATE
  const [showReturn, setShowReturn] = useState(false)
  const [reason, setReason] = useState("")
  const [message, setMessage] = useState("")
  const [returnStatus, setReturnStatus] = useState(null)

  const steps = ["PLACED", "SHIPPED", "DELIVERED"]

  useEffect(() => {
    const token = localStorage.getItem("token")
    if (!token) {
      setError("Login required")
      setLoading(false)
      return
    }

    // fetch order
    getOrderById(token, orderId)
      .then(res => setOrder(res.data))
      .catch(() => setError("Unable to load order"))
      .finally(() => setLoading(false))

    // 🔥 fetch return status
    axios
      .get(`http://127.0.0.1:8000/returns/order/${orderId}`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })
      .then(res => {
        if (res.data) {
          setReturnStatus(res.data)
        }
      })
      .catch(() => {})
  }, [orderId])

  const handleReturnSubmit = async () => {
    try {
      const token = localStorage.getItem("token")

      await axios.post(
        "http://127.0.0.1:8000/returns/request",
        {
          order_id: order.order_id,
          reason,
          message
        },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      // 🔥 refetch return status after submit
      const res = await axios.get(
        `http://127.0.0.1:8000/returns/order/${orderId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      setReturnStatus(res.data)
      setShowReturn(false)
    } catch (err) {
      alert(
        err.response?.data?.detail ||
          "Failed to submit return request"
      )
    }
  }

  if (loading) return <p className={styles.state}>Loading receipt…</p>
  if (error) return <p className={styles.state}>{error}</p>
  if (!order) return null

  // 💰 GST BREAKUP (SAFE)
  const totalAmount = Number(order.total_amount)
  const subtotal = +(totalAmount / 1.18).toFixed(2)
  const gst = +(totalAmount - subtotal).toFixed(2)

  return (
    <div className={styles.page}>
      <button className={styles.back} onClick={() => navigate("/orders")}>
        ← Orders
      </button>

      {/* HEADER */}
      <header className={styles.header}>
        <h1>Order Receipt</h1>
        <p>
          Order #{order.order_id} •{" "}
          {new Date(order.created_at).toLocaleDateString()} •{" "}
          <span className={styles.status}>{order.status}</span>
        </p>
      </header>

      {/* TIMELINE */}
      <div className={styles.timeline}>
        {steps.map((step, index) => {
          const isDone =
            steps.indexOf(step) <= steps.indexOf(order.status)

          return (
            <div
              key={step}
              className={`${styles.step} ${isDone ? styles.done : ""}`}
            >
              <div className={styles.circle}>
                {isDone ? "✓" : index + 1}
              </div>
              <span>{step}</span>
            </div>
          )
        })}
      </div>

      <hr className={styles.divider} />

      {/* ITEMS */}
      <section>
        <h2>Items Purchased</h2>
        {order.items.map((item, i) => (
          <div key={i} className={styles.item}>
            <div>
              <p className={styles.name}>{item.product_name}</p>
              <span className={styles.qty}>
                Qty {item.quantity} × ₹{item.price}
              </span>
            </div>
            <strong>₹{item.price * item.quantity}</strong>
          </div>
        ))}
      </section>

      <hr className={styles.divider} />

      {/* 💰 PRICE BREAKUP */}
      <section className={styles.priceBox}>
        <div className={styles.row}>
          <span>Subtotal</span>
          <span>₹{subtotal}</span>
        </div>

        <div className={styles.row}>
          <span>GST (18%)</span>
          <span>₹{gst}</span>
        </div>

        <div className={styles.totalRow}>
          <strong>Total Amount</strong>
          <strong>₹{totalAmount}</strong>
        </div>
      </section>

      {/* DOWNLOAD INVOICE */}
      {order.status === "DELIVERED" && (
        <a
          href={`http://127.0.0.1:8000/invoice/order/${order.order_id}`}
          target="_blank"
          rel="noreferrer"
          className={styles.invoiceBtn}
        >
          Download Invoice (PDF)
        </a>
      )}

      {/* ✅ RETURN SECTION */}
      {order.status === "DELIVERED" && (
        <section className={styles.returnBox}>
          {returnStatus ? (
            <div className={styles.returnStatusBox}>
              <h3>Return Requested</h3>
              <p>
                <strong>Status:</strong>{" "}
                <span
                  className={
                    styles[returnStatus.status.toLowerCase()]
                  }
                >
                  {returnStatus.status}
                </span>
              </p>
              <p>
                <strong>Reason:</strong> {returnStatus.reason}
              </p>
            </div>
          ) : !showReturn ? (
            <button
              className={styles.returnBtn}
              onClick={() => setShowReturn(true)}
            >
              Request Return
            </button>
          ) : (
            <div className={styles.returnForm}>
              <select
                value={reason}
                onChange={e => setReason(e.target.value)}
              >
                <option value="">Select reason</option>
                <option value="Damaged item">Damaged item</option>
                <option value="Wrong item">Wrong item</option>
                <option value="Not as described">
                  Not as described
                </option>
                <option value="Other">Other</option>
              </select>

              <textarea
                placeholder="Additional details (optional)"
                value={message}
                onChange={e => setMessage(e.target.value)}
              />

              <div className={styles.returnActions}>
                <button onClick={handleReturnSubmit}>
                  Submit Return
                </button>
                <button
                  className={styles.cancel}
                  onClick={() => setShowReturn(false)}
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </section>
      )}

      <p className={styles.note}>
        Thank you for shopping with <b>SmartCart</b>.
      </p>
    </div>
  )
}
