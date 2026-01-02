import styles from "./Reviews.module.css"

export default function ReviewSummary({ rating = 0, count = 0 }) {
  return (
    <div className={styles.summary}>
      <div className={styles.ratingBlock}>
        <span className={styles.ratingValue}>
          {rating.toFixed(1)}
        </span>
        <span className={styles.outOf}>
          out of 5
        </span>
      </div>

      <div className={styles.reviewCount}>
        Based on {count} review{count !== 1 ? "s" : ""}
      </div>
    </div>
  )
}
