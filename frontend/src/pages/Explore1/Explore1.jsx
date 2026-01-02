import { useSearchParams } from "react-router-dom"
import styles from "./Explore1.module.css"
import { EXPLORE1_CONFIG } from "./explore1Config"

export default function Explore1() {
  const [params] = useSearchParams()
  const type = params.get("type")


  const config = EXPLORE1_CONFIG[type]

  const meta = config || {
    heroTitle: "Explore",
    heroSubtitle: "Curated picks for you"
  }


  return (
    <div className={styles.page}>
      {/* HERO */}
      <section className={styles.hero}>
        <h1>{meta.herotitle}</h1>
        <p>{meta.heroSubtitle}</p>
      </section>

      {/* FILTER BAR (placeholder) */}
      <section className={styles.filters}>
        <span>Filters coming here</span>
      </section>

      {/* CURATED SECTIONS */}
      <section className={styles.sections}>
        <h2>Curated for you</h2>
        <div className={styles.placeholder}>
          Section-based products will load here
        </div>
      </section>

      {/* PRODUCT GRID */}
      <section className={styles.products}>
        <h2>All Products</h2>
        <div className={styles.placeholder}>
          Product grid will load here
        </div>
      </section>
    </div>
  )
}
