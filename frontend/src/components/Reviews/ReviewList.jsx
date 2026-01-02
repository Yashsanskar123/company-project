import { useState } from "react"
import styles from "./Reviews.module.css"

/* =========================
   HELPER: SPLIT INTO LINES
========================= */
const splitIntoLines = (text) => {
  if (!text || typeof text !== "string") return []

  return text
    .replace(/“|”|"/g, "")
    .split(/\.|\n|,/)
    .map(t => t.trim())
    .filter(Boolean)
}

export default function ReviewList({
  reviews = [],
  onEdit,
  onDelete
}) {
  // how many reviews visible
  const [visibleCount, setVisibleCount] = useState(3)

  // expanded state per review
  const [expandedReviews, setExpandedReviews] =
    useState({})

  if (!Array.isArray(reviews) || reviews.length === 0) {
    return (
      <p className={styles.noReviews}>
        No customer reviews yet.
      </p>
    )
  }

  const toggleExpanded = (key) => {
    setExpandedReviews(prev => ({
      ...prev,
      [key]: !prev[key]
    }))
  }

  return (
    <div className={styles.reviewList}>
      <h4 className={styles.reviewTitle}>
        Customer reviews
      </h4>

      {reviews.slice(0, visibleCount).map((review, index) => {
        const key = review.review_id || index

        const isOwnReview =
          review.user_name === "You" ||
          review.user === "You"

        const lines = splitIntoLines(
          review.review_content || review.text
        )

        const expanded = expandedReviews[key]

        const visibleLines = expanded
          ? lines
          : lines.slice(0, 1)

        return (
          <div
            key={key}
            className={styles.reviewCard}
          >
            {/* HEADER */}
            <div className={styles.reviewHeader}>
              <div>
                <span className={styles.reviewer}>
                  {review.user_name ||
                    review.user ||
                    "Amazon Customer"}
                </span>

                <span className={styles.reviewRating}>
                  {"⭐".repeat(
                    Math.round(review.rating || 4)
                  )}
                </span>

                {/* ⚠️ FAKE REVIEW BADGE */}
                {review.is_fake && (
                  <span
                    className={styles.fakeBadge}
                    title={`Fake score: ${review.fake_score}\n${review.reason}`}
                  >
                    ⚠️ Possibly fake
                  </span>
                )}
              </div>

              {isOwnReview && (
                <div className={styles.reviewActions}>
                  <button
                    type="button"
                    onClick={() => onEdit?.(review)}
                  >
                    ✏️
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onDelete?.(key)
                    }
                  >
                    🗑️
                  </button>
                </div>
              )}
            </div>

            {/* CONTENT */}
            <div className={styles.reviewBody}>
              {visibleLines.map((line, i) => (
                <p
                  key={i}
                  className={styles.reviewText}
                >
                  “{line}”
                </p>
              ))}

              {lines.length > 1 && (
                <button
                  type="button"
                  className={styles.viewMoreBtn}
                  onClick={() =>
                    toggleExpanded(key)
                  }
                >
                  {expanded
                    ? "View less"
                    : "View more"}
                </button>
              )}
            </div>
          </div>
        )
      })}

      {/* READ MORE REVIEWS */}
      {reviews.length > visibleCount && (
        <button
          type="button"
          className={styles.readMoreReviews}
          onClick={() =>
            setVisibleCount(reviews.length)
          }
        >
          Read more reviews
        </button>
      )}
    </div>
  )
}
