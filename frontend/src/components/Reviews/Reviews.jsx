import { useEffect, useState } from "react"
import axios from "axios"

import ReviewSummary from "./ReviewSummary"
import SentimentBar from "./SentimentBar"
import ReviewList from "./ReviewList"
import styles from "./Reviews.module.css"

/* ======================
   NORMALIZE BACKEND REVIEWS
   (handles comma-combined data)
====================== */
const normalizeBackendReviews = (rawReviews = []) => {
  const finalReviews = []

  if (!Array.isArray(rawReviews)) return finalReviews

  rawReviews.forEach((r, rIndex) => {
    // 1️⃣ Users
    const users = String(r.user_name || "")
      .split(",")
      .map(u => u.trim())
      .filter(Boolean)

    // 2️⃣ Paragraph-level split (NOT comma!)
    const paragraphs = String(r.review_content || "")
      .split(/\n|”\s*“|"\s*"/)   // 🔥 line-wise split
      .map(p => p.replace(/^“|”$/g, "").trim())
      .filter(Boolean)


    // fallback: agar paragraph split fail
    if (paragraphs.length === 0 && r.review_content) {
      paragraphs.push(String(r.review_content))
    }

    const max = Math.max(users.length, paragraphs.length)

    for (let i = 0; i < max; i++) {
      finalReviews.push({
        review_id: `${r.review_id || rIndex}-${i}`,
        user_name: users[i] || "Amazon Customer",
        review_title: r.review_title || "",
        review_content: paragraphs[i] || paragraphs[0],
        rating: r.rating || 4
      })
    }
  })

  return finalReviews
}


export default function Reviews({ productId }) {
  const [data, setData] = useState(null)
  const [reviews, setReviews] = useState([])

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // modal + form state
  const [showModal, setShowModal] = useState(false)
  const [editingId, setEditingId] = useState(null)

  const [rating, setRating] = useState(0)
  const [title, setTitle] = useState("")
  const [text, setText] = useState("")

  // toast
  const [toast, setToast] = useState(null)

  useEffect(() => {
    if (!productId) return

    setLoading(true)
    setError(null)

    axios
      .get(`http://localhost:8000/products/${productId}/reviews`)
      .then(res => {
        setData(res.data)

        const rawReviews = res.data?.reviews || []
        const normalized = normalizeBackendReviews(rawReviews)

        // 🔥 FINAL SAFETY: empty kabhi nahi
        setReviews(
          normalized.length > 0 ? normalized : rawReviews
        )
      })
      .catch(() => {
        setError("Failed to load reviews")
      })
      .finally(() => {
        setLoading(false)
      })
  }, [productId])

  /* ======================
     HELPERS
  ====================== */

  const showToast = msg => {
    setToast(msg)
    setTimeout(() => setToast(null), 2500)
  }

  const closeModal = () => {
    setShowModal(false)
    setEditingId(null)
    setRating(0)
    setTitle("")
    setText("")
  }

  /* ======================
     SUBMIT / EDIT
  ====================== */

  const handleSubmit = () => {
    if (!rating || !text.trim()) return

    if (editingId) {
      // EDIT
      setReviews(prev =>
        prev.map(r =>
          r.review_id === editingId
            ? {
                ...r,
                review_title: title,
                review_content: text,
                rating
              }
            : r
        )
      )
      showToast("Review updated successfully ✅")
    } else {
      // ADD
      const newReview = {
        review_id: Date.now(),
        user_name: "You",
        review_title: title,
        review_content: text,
        rating
      }

      setReviews(prev => [newReview, ...prev])
      showToast("Review submitted successfully ✅")
    }

    closeModal()
  }

  /* ======================
     EDIT / DELETE HANDLERS
  ====================== */

  const handleEdit = review => {
    setEditingId(review.review_id)
    setRating(review.rating || 0)
    setTitle(review.review_title || "")
    setText(review.review_content || "")
    setShowModal(true)
  }

  const handleDelete = id => {
    if (!window.confirm("Delete this review?")) return

    setReviews(prev => prev.filter(r => r.review_id !== id))
    showToast("Review deleted 🗑️")
  }

  /* ======================
     STATES
  ====================== */

  if (loading) {
    return (
      <section className={styles.reviewsWrapper}>
        <p>Loading reviews...</p>
      </section>
    )
  }

  if (error) {
    return (
      <section className={styles.reviewsWrapper}>
        <p>{error}</p>
      </section>
    )
  }

  return (
    <section className={styles.reviewsWrapper}>
      {/* HEADER */}
      <div className={styles.reviewHeaderRow}>
        <ReviewSummary
         rating={data?.rating || 0}
         count={data?.count || reviews.length} />

        <button
          className={styles.writeReviewBtn}
          onClick={() => setShowModal(true)}
        >
          ✍️ Write a review
        </button>
      </div>

      {/* MODAL */}
      {showModal && (
        <div className={styles.modalOverlay} onClick={closeModal}>
          <div
            className={styles.modal}
            onClick={e => e.stopPropagation()}
          >
            <h3 className={styles.modalTitle}>
              {editingId ? "Edit review" : "Write a review"}
            </h3>

            {/* STARS */}
            <div className={styles.starRow}>
              {[1, 2, 3, 4, 5].map(n => (
                <span
                  key={n}
                  className={
                    n <= rating
                      ? styles.starActive
                      : styles.star
                  }
                  onClick={() => setRating(n)}
                >
                  ★
                </span>
              ))}
            </div>

            <input
              className={styles.input}
              placeholder="Review title"
              value={title}
              onChange={e => setTitle(e.target.value)}
            />

            <textarea
              className={styles.textarea}
              placeholder="Share your experience"
              value={text}
              onChange={e => setText(e.target.value)}
            />

            <div className={styles.modalActions}>
              <button
                className={styles.cancelBtn}
                onClick={closeModal}
              >
                Cancel
              </button>

              <button
                className={styles.submitBtn}
                onClick={handleSubmit}
                disabled={!rating || !text.trim()}
              >
                {editingId ? "Update review" : "Submit review"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CONTENT */}
      {reviews.length === 0 ? (
        <p>No reviews yet. Be the first to review this product.</p>
      ) : (
        <>
          <SentimentBar
            sentiment={{ positive: 70, neutral: 20, negative: 10 }}
          />

          <ReviewList
            reviews={reviews}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        </>
      )}

      {/* TOAST */}
      {toast && (
        <div className={styles.toast}>
          {toast}
        </div>
      )}
    </section>
  )
}
