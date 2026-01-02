import { useState } from "react"
import { useNavigate, useLocation } from "react-router-dom"
import { loginUser, registerUser, getMe } from "../../services/authApi"
import { useAuth } from "../../context/AuthContext"
import styles from "./AuthPage.module.css"

export default function AuthPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { login } = useAuth()

  const [mode, setMode] = useState("login") // login | signup
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const isLogin = mode === "login"

  // ✅ STEP-3: where to go after login
  const redirectTo = location.state?.from || "/"

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    try {
      if (isLogin) {
        const res = await loginUser({ email, password })
        const token = res.data.access_token
        const me = await getMe(token)

        login(token, me.data)

        // ✅ redirect user back to intended page
        navigate(redirectTo, { replace: true })
      } else {
        await registerUser({ email, password })
        setMode("login")
      }
    } catch {
      setError(
        isLogin
          ? "Invalid email or password"
          : "User already exists"
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={styles.wrapper}>
      <div className={styles.card}>
        <h1 className={styles.title}>
          {isLogin ? "Welcome Back 👋" : "Create Account 🚀"}
        </h1>

        <p className={styles.subtitle}>
          {isLogin
            ? "Login to continue shopping"
            : "Signup to start your journey"}
        </p>

        <form className={styles.form} onSubmit={handleSubmit}>
          <input
            className={styles.input}
            type="email"
            placeholder="Email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
          />

          <input
            className={styles.input}
            type="password"
            placeholder="Password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
          />

          {error && (
            <p className={styles.error}>{error}</p>
          )}

          <button
            className={styles.button}
            disabled={loading}
          >
            {loading
              ? "Please wait..."
              : isLogin
              ? "Login"
              : "Create Account"}
          </button>
        </form>

        <div className={styles.switch}>
          {isLogin ? (
            <p>
              New here?{" "}
              <span
                className={styles.link}
                onClick={() => setMode("signup")}
              >
                Create account
              </span>
            </p>
          ) : (
            <p>
              Already have an account?{" "}
              <span
                className={styles.link}
                onClick={() => setMode("login")}
              >
                Login
              </span>
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
