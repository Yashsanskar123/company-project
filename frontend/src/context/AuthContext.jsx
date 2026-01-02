import { createContext, useContext, useEffect, useState } from "react"
import { getMe } from "../services/authapi"

const AuthContext = createContext()

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(null)
  const [loading, setLoading] = useState(true)

  // 🔁 Load token from localStorage on refresh
  useEffect(() => {
    const savedToken = localStorage.getItem("token")

    if (savedToken) {
      setToken(savedToken)

      getMe(savedToken)
        .then(res => setUser(res.data))
        .catch(() => {
          localStorage.removeItem("token")
          setToken(null)
          setUser(null)
        })
        .finally(() => setLoading(false))
    } else {
      setLoading(false)
    }
  }, [])

  // 🔐 LOGIN
  const login = (accessToken, userData) => {
    localStorage.setItem("token", accessToken)
    setToken(accessToken)
    setUser(userData)
  }

  // 🚪 LOGOUT
  const logout = () => {
    localStorage.removeItem("token")
    setToken(null)
    setUser(null)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        login,
        logout,
        loading,
        isAuthenticated: !!user
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
