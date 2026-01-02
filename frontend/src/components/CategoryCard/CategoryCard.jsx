import styles from "./CategoryCard.module.css"

export default function CategoryCard({
  icon,
  name,
  description,
  onClick,

  // 🆕 NEW (optional – catalogue mode)
  catalogues,
  ctaText,
  parent
}) {
  // ============================
  // 🆕 CATALOGUE MODE
  // ============================
  if (Array.isArray(catalogues) && catalogues.length > 0) {
    return (
      <div className={styles.catalogueCard}>
        <h3 className={styles.catalogueTitle}>
          {name}
        </h3>

        <div className={styles.catalogueGrid}>
          {catalogues.map((item, index) => (
            <div
              key={index}
              className={styles.catalogueItem}
              role="button"
              tabIndex={0}
              onClick={() =>
                onClick && onClick(item)
              }
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  onClick && onClick(item)
                }
              }}
            >
              <img
                src={item.image}
                alt={item.label}
              />
              <span>{item.label}</span>
            </div>
          ))}
        </div>

        {ctaText && (
          <button
            className={styles.catalogueCTA}
            onClick={() =>
              onClick &&
              onClick({ parent })
            }
          >
            {ctaText} →
          </button>
        )}
      </div>
    )
  }

  // ============================
  // ✅ OLD MODE (UNCHANGED)
  // ============================
  return (
    <div
      className={styles.card}
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          onClick && onClick()
        }
      }}
    >
      <div className={styles.icon}>{icon}</div>
      <h3>{name}</h3>
      <p>{description}</p>
    </div>
  )
}
