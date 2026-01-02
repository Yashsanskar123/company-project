import api from "./api"

// ===================
// Health
// ===================
export const healthCheck = () =>
  api.get("/health")

// ===================
// Categories
// ===================
export const getCategories = () =>
  api.get("/categories/")

export const getParentCategories = () =>
  api.get("/categories/parents")

// ===================
// Products
// ===================
export const getTopProducts = () =>
  api.get("/products/top")

export const getProductById = (id) =>
  api.get(`/products/${id}`)

export const getProductsByCategory = (categoryId) =>
  api.get(`/products/by-category/${categoryId}`)

export const getProductsByParent = (parentName) =>
  api.get(`/products/by-parent/${encodeURIComponent(parentName)}`)

// ===================
// 🔍 NORMAL SEARCH (filters supported)
// ===================
export const searchProducts = (query, filters = {}) =>
  api.get("/search", {
    params: {
      q: query,
      ...filters
    }
  })

// ===================
// 🧠 SMART SEARCH (NLP-based)
// ===================
export const smartSearchProducts = (query) =>
  api.get("/search/smart-search", {
    params: { q: query }
  })

// ===================
// Reviews
// ===================
export const getProductReviews = (productId) =>
  api.get(`/products/${productId}/reviews`)
