import styles from "./Reviews.module.css"

export default function SentimentBar() {
  // 🔹 Dummy sentiment data (ML baad me replace karega)
  const sentiment = {
    positive: 72,
    neutral: 18,
    negative: 10
  }

  return (
    <div className={styles.sentiment}>
      <h4 className={styles.sentimentTitle}>
        What people feel
      </h4>

      <div className={styles.sentimentRow}>
        <span>😊 {sentiment.positive}%</span>
        <div className={styles.bar}>
          <div
            className={`${styles.fill} ${styles.positive}`}
            style={{ width: `${sentiment.positive}%` }}
          />
        </div>
      </div>

      <div className={styles.sentimentRow}>
        <span>😐 {sentiment.neutral}%</span>
        <div className={styles.bar}>
          <div
            className={`${styles.fill} ${styles.neutral}`}
            style={{ width: `${sentiment.neutral}%` }}
          />
        </div>
      </div>

      <div className={styles.sentimentRow}>
        <span>😠 {sentiment.negative}%</span>
        <div className={styles.bar}>
          <div
            className={`${styles.fill} ${styles.negative}`}
            style={{ width: `${sentiment.negative}%` }}
          />
        </div>
      </div>
    </div>
  )
}
