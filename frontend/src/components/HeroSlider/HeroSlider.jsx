import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import styles from "./HeroSlider.module.css"

const HERO_BANNERS = [
  {
    id: "new-launch",
    image: "/banners/2026-New-Launch-Products.jpeg",
    type: "new-launch"
  },
  {
    id: "blockbuster",
    image: "/banners/Blockbuster_Sale.jpeg",
    type: "blockbuster"
  },
  {
    id: "winter-sale",
    image: "/banners/Ultimate_Winter_Sale.jpeg",
    type: "winter"
  },
  {
    id: "winter-essentials",
    image: "/banners/Winter_Must_Haves.jpeg",
    type: "winter"
  },
  {
    id: "budget",
    image: "/banners/Under_99_Home_Essentials.jpeg",
    type: "budget"
  }
]

export default function HeroSlider() {
  const [index, setIndex] = useState(0)
  const navigate = useNavigate()

  useEffect(() => {
    const interval = setInterval(() => {
      setIndex(prev => (prev + 1) % HERO_BANNERS.length)
    }, 4500)

    return () => clearInterval(interval)
  }, [])

  const handleClick = (type) => {
    navigate(`/explore1?type=${type}`)
  }

  return (
    <div className={styles.slider}>
      {HERO_BANNERS.map((banner, i) => (
        <div
          key={banner.id}
          className={`${styles.slide} ${
            i === index ? styles.active : ""
          }`}
          style={{ backgroundImage: `url(${banner.image})` }}
          onClick={() => handleClick(banner.type)}
        />
      ))}

      <button
        className={styles.left}
        onClick={() =>
          setIndex(index === 0 ? HERO_BANNERS.length - 1 : index - 1)
        }
        aria-label="Previous banner"
      >
        ‹
      </button>

      <button
        className={styles.right}
        onClick={() => setIndex((index + 1) % HERO_BANNERS.length)}
        aria-label="Next banner"
      >
        ›
      </button>
    </div>
  )
}
