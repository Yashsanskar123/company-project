import { useState, useEffect } from "react"
import styles from "./SafeImage.module.css"

export default function SafeImage({ src, alt }) {
  const isFakePlaceholder =
    typeof src === "string" &&
    src.includes("placehold.co")

  const [imgSrc, setImgSrc] = useState(
    !src || src.trim() === "" || isFakePlaceholder
      ? "/fallback.png"
      : src
  )

  useEffect(() => {
    if (!src || src.trim() === "" || isFakePlaceholder) {
      setImgSrc("/fallback.png")
    } else {
      setImgSrc(src)
    }
  }, [src, isFakePlaceholder])

  return (
    <div className={styles.wrapper}>
      <img
        src={imgSrc}
        alt={alt || "Product"}
        loading="lazy"
        onError={() => setImgSrc("/fallback.png")}
      />
    </div>
  )
}
