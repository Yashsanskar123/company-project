import styles from "./Home1.module.css"
import { useNavigate } from "react-router-dom"
import { useParentCategories } from "../../services/useCategories"

/* ================================
   CATEGORY → CATALOGUE MAPPING
================================ */

const CATEGORY_CATALOGUES = {
  Electronics: [
    {
      label: "Mobiles",
      image: "/Categories/electronics/istockphoto-1400570369-612x612.jpg",
      query: "mobile"
    },
    {
      label: "Laptops",
      image:
        "/Categories/computer-accesories/360_F_157252215_Z1RqMmlv4oJCQ5BtcocC3MZ0MDYtcmI1.jpg",
      query: "laptop"
    },
    {
      label: "Headphones",
      image:
        "/Categories/computer-accesories/360_F_237119664_mTl1rXqLQ0V3b1UgAX5vewsT0ezEQXs2.jpg",
      query: "headphones"
    },
    {
      label: "Accessories",
      image:
        "/Categories/computer-accesories/360_F_157252215_Z1RqMmlv4oJCQ5BtcocC3MZ0MDYtcmI1.jpg",
      query: "accessories"
    }
  ],

  "Home & Kitchen": [
    {
      label: "Kitchen Essentials",
      image:
        "/Categories/home-kitchen/istockphoto-476392316-612x612.jpg",
      query: "kitchen"
    },
    {
      label: "Home Decor",
      image:
        "/Categories/home-improvement/interior-design-7215148_1280.jpg",
      query: "decor"
    },
    {
      label: "Home Storage",
      image: "/Categories/groceries/2.jpg",
      query: "storage"
    },
    {
      label: "Cleaning Tools",
      image: "/Categories/office-products/1.jpg",
      query: "cleaning"
    }
  ],

  Books: [
    {
      label: "Fiction",
      image: "/Categories/books/1.jpg",
      query: "fiction"
    },
    {
      label: "Education",
      image: "/Categories/books/2.jpg",
      query: "education"
    },
    {
      label: "Comics",
      image: "/Categories/books/3.jpg",
      query: "comics"
    },
    {
      label: "Biographies",
      image: "/Categories/books/4.jpg",
      query: "biography"
    }
  ],

  Sports: [
    {
      label: "Fitness",
      image: "/Categories/sports/1.jpg",
      query: "fitness"
    },
    {
      label: "Outdoor",
      image: "/Categories/sports/2.jpg",
      query: "outdoor"
    },
    {
      label: "Cricket",
      image: "/Categories/sports/3.jpg",
      query: "cricket"
    },
    {
      label: "Accessories",
      image: "/Categories/sports/4.jpg",
      query: "sports accessories"
    }
  ]
}

/* ================================
   HOME1 PAGE (ONLY 4 CATEGORIES)
================================ */

export default function Home1() {
  const navigate = useNavigate()

  const {
    items: parentCategories,
    loading,
    error
  } = useParentCategories()

  // ✅ pick only first 4 categories
  const visibleCategories =
    parentCategories?.slice(0, 4) || []

  return (
    <section className={styles.wrapper}>
      <h1 className={styles.title}>
        Browse Categories
      </h1>

      <p className={styles.subtitle}>
        Explore curated catalogues inside each category
      </p>

      {loading && <p>Loading categories...</p>}
      {error && <p>{error}</p>}

      <div className={styles.catalogueGrid}>
        {!loading &&
          visibleCategories.map(cat => {
            const catalogues =
              CATEGORY_CATALOGUES[cat.name]

            if (!catalogues) return null

            return (
              <div
                key={cat.name}
                className={styles.catalogueBlock}
              >
                <h2 className={styles.categoryTitle}>
                  {cat.name}
                </h2>

                <div className={styles.cards}>
                  {catalogues.map(item => (
                    <div
                      key={item.label}
                      className={styles.card}
                      onClick={() =>
                        navigate(
                          `/products?search=${encodeURIComponent(
                            item.query
                          )}`
                        )
                      }
                    >
                      <img
                        src={item.image}
                        alt={item.label}
                      />
                      <span>{item.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
      </div>
    </section>
  )
}
