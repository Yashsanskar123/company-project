import { Outlet } from "react-router-dom"
import Navbar from "../../components/Navbar/Navbar"
import Footer from "../../components/Footer/Footer"
import CompareBar from "../../components/CompareBar/CompareBar"
import styles from "./MainLayout.module.css"

export default function MainLayout() {
  return (
    <div className={styles.layout}>
      <Navbar />

      {/* 🔥 Compare Bar (appears only when 2 items selected) */}
      <CompareBar />

      <main className={styles.content}>
        <Outlet />
      </main>

      <Footer />
    </div>
  )
}
