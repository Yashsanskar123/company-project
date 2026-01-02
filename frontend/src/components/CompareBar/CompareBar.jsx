import { useNavigate } from "react-router-dom"
import { useCompare } from "../../context/CompareContext"
import styles from "./CompareBar.module.css"

export default function CompareBar() {
  const navigate = useNavigate()
  const { compareItems, clearCompare } = useCompare()

  // 🛑 SAFETY GUARD
  if (!compareItems || compareItems.length < 2) return null

  return (
    <div className={styles.bar}>
      <span>
        Comparing <b>{compareItems[0].title}</b> &{" "}
        <b>{compareItems[1].title}</b>
      </span>

      <div className={styles.actions}>
        <button
          className={styles.compareBtn}
          onClick={() => {
            navigate("/compare")
          }}
        >
          Compare
        </button>

        <button
          className={styles.clearBtn}
          onClick={clearCompare}
        >
          Clear
        </button>
      </div>
    </div>
  )
}
