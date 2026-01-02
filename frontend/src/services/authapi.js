import axios from "axios"

const API_BASE = "http://127.0.0.1:8000"

// 📝 REGISTER
export const registerUser = async (payload) => {
  return axios.post(`${API_BASE}/auth/register`, payload)
}

// 🔐 LOGIN
export const loginUser = async (payload) => {
  return axios.post(`${API_BASE}/auth/login`, payload)
}

// 👤 GET CURRENT USER
export const getMe = async (token) => {
  return axios.get(`${API_BASE}/auth/me`, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  })
}
