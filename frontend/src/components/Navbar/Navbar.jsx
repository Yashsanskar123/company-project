import {
  ShoppingCart,
  Search,
  User,
  LogOut
} from "lucide-react"
import {
  useNavigate,
  useLocation
} from "react-router-dom"
import { useState, useRef, useEffect } from "react"
import styles from "./Navbar.module.css"
import { useCart } from "../../context/CartContext"
import { useAuth } from "../../context/AuthContext"

export default function Navbar() {
  const navigate = useNavigate()
  const location = useLocation()

  const { cartItems } = useCart()
  const { user, logout } = useAuth()

  const [query, setQuery] = useState("")
  const [open, setOpen] = useState(false)
  const [showToast, setShowToast] = useState(false)

  // 🔮 AUTOCOMPLETE STATE
  const [suggestions, setSuggestions] = useState([])
  const [showSuggestions, setShowSuggestions] =
    useState(false)

  const dropdownRef = useRef(null)

  // ===============================
  // 🧠 SEARCH MODE DETECTOR
  // ===============================
  const detectSearchMode = (q) => {
    const text = q.toLowerCase()

    if (
      text.includes("cheap") ||
      text.includes("budget") ||
      text.includes("good") ||
      text.includes("gaming") ||
      text.includes("value") ||
      text.includes("camera") ||
      text.includes("performance")
    ) {
      return "semantic"
    }

    if (
      text.includes("under") ||
      text.includes("below") ||
      text.includes("above") ||
      text.includes("rating") ||
      text.includes("star") ||
      text.includes("best") ||
      text.includes("top")
    ) {
      return "smart"
    }

    return "normal"
  }

  // ===============================
  // 🔮 AUTOCOMPLETE FETCH
  // ===============================
  const fetchSuggestions = async (value) => {
    if (value.trim().length < 2) {
      setSuggestions([])
      return
    }

    try {
      const res = await fetch(
        `http://127.0.0.1:8000/search/autocomplete?q=${encodeURIComponent(
          value
        )}`
      )
      const data = await res.json()
      setSuggestions(data || [])
    } catch {
      setSuggestions([])
    }
  }

  // ===============================
  // 🔍 SEARCH HANDLER (UPDATED)
  // ===============================
  const handleSearch = (e) => {
    e.preventDefault()
    if (!query.trim()) return

    const trimmed = query.trim()
    const mode = detectSearchMode(trimmed)

    setShowSuggestions(false)

    // 🔥 SAVE SEARCH HISTORY (TOKEN-BASED, SAFE)
    const token = localStorage.getItem("token")
    if (token) {
      fetch("http://localhost:8000/search/history", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          query: trimmed,
          mode
        })
      }).catch(() => {})
    }

    navigate(
      `/search?q=${encodeURIComponent(
        trimmed
      )}&mode=${mode}`
    )
  }

  const handleCartClick = () => {
    if (!user) {
      setShowToast(true)
      setTimeout(() => setShowToast(false), 3000)
      return
    }
    navigate("/cart")
  }

  // ===============================
  // 🔄 CLEAR SEARCH ON ROUTE CHANGE
  // ===============================
  useEffect(() => {
    const params = new URLSearchParams(
      location.search
    )
    const q = params.get("q")

    if (!q) {
      setQuery("")
      setShowSuggestions(false)
    }
  }, [location])

  // ===============================
  // ❌ CLOSE DROPDOWNS ON OUTSIDE CLICK
  // ===============================
  useEffect(() => {
    const handler = (e) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target)
      ) {
        setOpen(false)
        setShowSuggestions(false)
      }
    }

    document.addEventListener("mousedown", handler)
    return () =>
      document.removeEventListener(
        "mousedown",
        handler
      )
  }, [])

  const greetingName =
    user?.name ||
    (user?.email
      ? user.email.split("@")[0]
      : "Guest")

  return (
    <>
      <header className={styles.navbar}>
        <div className={styles.container}>
          {/* LOGO */}
          <div
            className={styles.logo}
            onClick={() => {
              setQuery("")
              setShowSuggestions(false)
              navigate("/")
            }}
          >
            Smart<span>Cart</span>
          </div>

          {/* SEARCH */}
          <form
            className={styles.searchBar}
            onSubmit={handleSearch}
          >
            <Search size={16} />

            <input
              placeholder="Search products..."
              value={query}
              onChange={(e) => {
                const val = e.target.value
                setQuery(val)
                fetchSuggestions(val)
                setShowSuggestions(true)
              }}
            />

            {/* AUTOCOMPLETE */}
            {showSuggestions &&
              suggestions.length > 0 && (
                <div
                  className={
                    styles.suggestionsBox
                  }
                >
                  {suggestions.map((item, i) => (
                    <div
                      key={i}
                      className={
                        styles.suggestionItem
                      }
                      onClick={() => {
                        setQuery(item)
                        setShowSuggestions(false)
                        navigate(
                          `/search?q=${encodeURIComponent(
                            item
                          )}&mode=${detectSearchMode(
                            item
                          )}`
                        )
                      }}
                    >
                      {item}
                    </div>
                  ))}
                </div>
              )}
          </form>

          {/* ACTIONS */}
          <div className={styles.actions}>
            <div
              className={`${styles.navText} ${styles.navTextMuted}`}
            >
              Hi, {greetingName}
              {user ? " 👋" : ""}
            </div>

            <button
              className={styles.navBtn}
              onClick={() => navigate("/products")}
            >
              Products
            </button>

            <button
              className={styles.cartBtn}
              onClick={handleCartClick}
            >
              <ShoppingCart size={18} />
              {cartItems.length > 0 && (
                <span className={styles.badge}>
                  {cartItems.length}
                </span>
              )}
            </button>

            {user ? (
              <div
                className={styles.profileWrap}
                ref={dropdownRef}
              >
                <button
                  className={styles.profileBtn}
                  onClick={() =>
                    setOpen(!open)
                  }
                >
                  <User size={18} />
                </button>

                {open && (
                  <div
                    className={styles.profileMenu}
                  >
                    <p className={styles.email}>
                      {user.email}
                    </p>

                    <button
                      onClick={() =>
                        navigate("/orders")
                      }
                    >
                      My Orders
                    </button>

                    <button
                      className={styles.logout}
                      onClick={() => {
                        logout()
                        setOpen(false)
                        navigate("/")
                      }}
                    >
                      <LogOut size={16} />
                      Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                className={styles.loginBtn}
                onClick={() =>
                  navigate("/auth")
                }
              >
                Login
              </button>
            )}
          </div>
        </div>
      </header>

      {/* LOGIN TOAST */}
      {showToast && (
        <div className={styles.loginToast}>
          <span>
            Login to continue shopping
          </span>
          <button
            onClick={() =>
              navigate("/auth", {
                state: { from: "/cart" }
              })
            }
          >
            Login
          </button>
        </div>
      )}
    </>
  )
}
