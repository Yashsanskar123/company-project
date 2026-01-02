import axios from "axios"

const API_URL = "http://localhost:8000"

// 🔐 Helper: auth header
const authHeader = (token) => ({
  headers: {
    Authorization: `Bearer ${token}`
  }
})

// 🛒 Create order
export const createOrder = (token, payload) => {
  return axios.post(
    `${API_URL}/orders/create`,
    payload,
    authHeader(token)
  )
}

// 📦 Get my orders (THIS WAS FAILING)
export const getMyOrders = (token) => {
  return axios.get(
    `${API_URL}/orders/my`,
    authHeader(token)
  )
}

// 🔍 Get single order detail
export const getOrderById = (token, orderId) => {
  return axios.get(
    `${API_URL}/orders/${orderId}`,
    authHeader(token)
  )
}
