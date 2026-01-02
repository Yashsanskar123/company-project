// src/utils/resolveProductImage.js

// Category → folder mapping based on your actual folders
const CATEGORY_MAP = [
  { keys: ["electronics", "mobile", "laptop", "camera", "tv"], folder: "electronics" },
  { keys: ["computer", "accessory", "keyboard", "mouse"], folder: "computer-accessories" },
  { keys: ["fashion", "clothing", "jeans", "shirt", "dress"], folder: "fashion" },
  { keys: ["sports", "gym", "cricket", "football"], folder: "sports" },
  { keys: ["books", "novel", "textbook"], folder: "books" },
  { keys: ["grocery", "food"], folder: "groceries" },
  { keys: ["kitchen", "home"], folder: "home-kitchen" },
  { keys: ["improvement", "tools"], folder: "home-improvement" },
  { keys: ["car", "bike", "automotive"], folder: "automotive" },
  { keys: ["beauty", "cosmetic", "makeup"], folder: "beauty" },
  { keys: ["toy", "kids"], folder: "toys" },
  { keys: ["music", "guitar", "instrument"], folder: "music-instruments" },
  { keys: ["office", "stationery"], folder: "office-products" }
]

// Helper: check if image is usable
function hasValidImage(img) {
  if (!img || typeof img !== "string") return false
  const trimmed = img.trim()
  if (trimmed === "") return false
  if (trimmed.includes("placehold")) return false
  return true
}

/**
 * Resolve product image safely
 * Rule:
 * 1️⃣ If real image exists → return it
 * 2️⃣ Else → return category-based fallback image
 */
export function resolveProductImage(product) {
  // 🔒 Case 1: Real image exists → DO NOTHING
  if (hasValidImage(product?.img_link)) {
    return product.img_link
  }

  // 🔍 Normalize category text
  const categoryText = (
    product?.category ||
    product?.product_name ||
    ""
  ).toLowerCase()

  // 🎯 Default fallback
  let folder = "electronics"

  // 🧠 Match category → folder
  for (const rule of CATEGORY_MAP) {
    if (rule.keys.some(k => categoryText.includes(k))) {
      folder = rule.folder
      break
    }
  }

  // 🎲 Random image (1–5)
  const imgIndex = Math.floor(Math.random() * 5) + 1

  // 🌈 Final fallback image
  return `/categories/${folder}/${imgIndex}.jpg`
}
