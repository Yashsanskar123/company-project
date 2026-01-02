import { Link } from "react-router-dom"
import styles from "./Footer.module.css"

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.links}>
        <Link to="/about">About Us</Link>
        <Link to="/contact">Contact Us</Link>
        <Link to="/returns">Returns & Refunds</Link>
        <Link to="/privacy">Privacy Policy</Link>
        <Link to="/terms">Terms & Conditions</Link>
      </div>

      <p className={styles.copy}>
        © 2025 Smart Shopping Cart. All rights reserved.
      </p>
    </footer>
  )
}
