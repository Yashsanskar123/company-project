import { useCompare } from "../../context/CompareContext"
import { useNavigate } from "react-router-dom"
import styles from "./Compare.module.css"
import { generateSmartReasons } from "../../utils/smartCompare"

export default function Compare() {
  const { compareItems, clearCompare } = useCompare()
  const navigate = useNavigate()

  if (!compareItems || compareItems.length < 2) {
    return (
      <div className={styles.empty}>
        <h2>Select 2 products to compare</h2>
        <button onClick={() => navigate("/")}>
          Go back
        </button>
      </div>
    )
  }

  const [a, b] = compareItems

  // ---------- SIMPLE AI LOGIC (EXISTING) ----------
  const betterPrice = a.price < b.price ? a : b
  const betterRating = (a.rating || 0) > (b.rating || 0) ? a : b

  let verdict = ""
  if (betterPrice.id === betterRating.id) {
    verdict = `${betterPrice.title} is the overall better choice because it offers better value and higher user ratings.`
  } else {
    verdict = `Choose ${betterPrice.title} if price matters, or ${betterRating.title} if performance and ratings matter more.`
  }

  // ---------- 🧠 SMART REASONS (NEW – SAFE ADD) ----------
  const smartReasons = generateSmartReasons(a, b)

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1>Product Comparison</h1>
        <button
          className={styles.clear}
          onClick={() => {
            clearCompare()
            navigate("/")
          }}
        >
          Clear comparison
        </button>
      </header>

      {/* PRODUCTS */}
      <div className={styles.products}>
        {[a, b].map(p => (
          <div key={p.id} className={styles.card}>
            <img src={p.image} alt={p.title} />
            <h3>{p.title}</h3>
            <p className={styles.category}>{p.category}</p>

            {/* 🧠 SMART REASONS */}
            <div className={styles.smartReasons}>
              <h4>Why choose this?</h4>
              <ul>
                {smartReasons[p.id]?.map((reason, idx) => (
                  <li key={idx}>{reason}</li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>

      {/* COMPARISON TABLE */}
      <div className={styles.compareBox}>
        <div className={styles.row}>
          <span>Price</span>
          <span className={betterPrice.id === a.id ? styles.win : ""}>
            ₹{a.price}
          </span>
          <span className={betterPrice.id === b.id ? styles.win : ""}>
            ₹{b.price}
          </span>
        </div>

        <div className={styles.row}>
          <span>Rating</span>
          <span className={betterRating.id === a.id ? styles.win : ""}>
            ⭐ {a.rating ?? "—"}
          </span>
          <span className={betterRating.id === b.id ? styles.win : ""}>
            ⭐ {b.rating ?? "—"}
          </span>
        </div>
      </div>

      {/* 🧠 AI VERDICT (EXISTING – UNTOUCHED) */}
      <div className={styles.verdict}>
        <h3>🧠 AI Verdict</h3>
        <p>{verdict}</p>

        <ul>
          {betterPrice.id === a.id && (
            <li>{a.title} is more affordable</li>
          )}
          {betterPrice.id === b.id && (
            <li>{b.title} is more affordable</li>
          )}

          {betterRating.id === a.id && (
            <li>{a.title} has better user ratings</li>
          )}
          {betterRating.id === b.id && (
            <li>{b.title} has better user ratings</li>
          )}
        </ul>
      </div>
    </div>
  )
}
