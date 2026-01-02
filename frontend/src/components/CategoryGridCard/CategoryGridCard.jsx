import styles from "./CategoryGridCard.module.css"


const CATEGORY_CTA_MAP = {
  "Electronics": "Shop the latest gadgets",
  "Fashion": "Discover trending styles",
  "Home & Kitchen": "Upgrade your home essentials",
  "Books": "Explore top reads & bestsellers",
  "Sports": "Gear up for the game",
  "Groceries": "Stock up daily essentials",
  "Beauty & Personal Care": "Refresh your self-care routine",

  "Car & Motorbike": "Upgrade your ride essentials",
  "Health & Personalcare": "Take care of your health",
  "Homeimprovement": "Build & fix with confidence",
  "Musicalinstruments": "Find your perfect sound",
  "OfficeProducts": "Upgrade your work setup",
  "Computers&Accessories": "Boost your tech setup",
  "Computers & Accessories": "Boost your tech setup"
}


const CATEGORY_FOLDER_MAP = {
  "Electronics": "electronics",
  "Fashion": "fashion",
  "Home & Kitchen": "home-kitchen",
  "Books": "books",
  "Sports": "sports",
  "Groceries": "groceries",
  "Beauty & Personal Care": "beauty",
  "Toys & Games": "toys",
  "Car & Motorbike": "automotive",
  "OfficeProducts": "office-products",
  "Officeproducts": "office-products",   // 🔥 ADD THIS
  "Computers & Accessories": "computer-accesories",
  "Musicalinstruments": "music-instruments",
  "Homeimprovement": "home-improvement",
  "Health & Personalcare": "beauty"


}

function getSubCategoryImage(title, index) {
  const folder = CATEGORY_FOLDER_MAP[title]
  if (!folder) return "/placeholder.jpg"
  return `/Categories/${folder}/${index + 1}.jpg`
}

export default function CategoryGridCard({
  title,
  subCategories = [],
  onSubClick
}) {
  return (
    <div className={styles.card}>
      <h3 className={styles.title}>{title}</h3>

      <div className={styles.grid}>
        {subCategories.slice(0, 4).map((sub, index) => (
          <div
            key={sub}
            className={styles.subCard}
            onClick={() => onSubClick(sub)}
          >
            <img
              src={getSubCategoryImage(title, index)}
              alt={sub}
              className={styles.image}
            />
            <span className={styles.label}>{sub}</span>
          </div>
        ))}
      </div>

      <span className={styles.cta}>
        {CATEGORY_CTA_MAP[title] || `Shop the latest from ${title}`}
      </span>
    </div>
  )
}
