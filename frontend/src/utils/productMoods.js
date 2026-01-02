// =====================================================
// PRODUCT MOODS — SCORING BASED (NO BOOLEAN FILTERING)
// =====================================================
//
// Goal:
// 1. Each mood should feel DISTINCT
// 2. Same products should NOT dominate all moods
// 3. Work with noisy / imperfect product data
// 4. No backend / ML dependency
//
// This file is PURE LOGIC (safe, reusable)
// =====================================================

export const PRODUCT_MOODS = {
  deals: {
    key: "deals",
    label: "🔥 Best Deals"
  },

  topRated: {
    key: "topRated",
    label: "⭐ Top Rated"
  },

  work: {
    key: "work",
    label: "💼 Work & Productivity",
    keywords: [
      "laptop",
      "notebook",
      "keyboard",
      "mouse",
      "monitor",
      "desktop",
      "pc",
      "computer",
      "office",
      "usb",
      "adapter",
      "cable"
    ]
  },

  gaming: {
    key: "gaming",
    label: "🎮 Entertainment & Gaming",
    keywords: [
      "gaming",
      "game",
      "headphone",
      "earphone",
      "earbuds",
      "speaker",
      "audio",
      "sound",
      "console",
      "controller"
    ]
  },

  home: {
    key: "home",
    label: "🏠 Home Essentials",
    keywords: [
      "home",
      "kitchen",
      "appliance",
      "mixer",
      "grinder",
      "vacuum",
      "iron",
      "clean",
      "cook",
      "utensil"
    ]
  }
}

// =====================================================
// SCORE A PRODUCT FOR A GIVEN MOOD
// =====================================================
//
// Returns a NUMBER (0 = not relevant)
// Higher score = more relevant
//
// This is the CORE of recommendation logic
// =====================================================

export const scoreProductForMood = (product, moodKey) => {
  if (!product || !moodKey) return 0

  const name = (product.product_name || "").toLowerCase()
  const category = (product.category || "").toLowerCase()

  const price =
    product.discounted_price ??
    product.actual_price ??
    0

  const rating = Number(product.rating) || 0

  let score = 0

  // =================================================
  // 🔥 BEST DEALS — price driven
  // =================================================
  if (moodKey === "deals") {
    if (price > 0 && price <= 1500) score += 5
    if (price > 1500 && price <= 3000) score += 3
    if (product.discounted_price) score += 3
    if (rating >= 3.5) score += 1
  }

  // =================================================
  // ⭐ TOP RATED — rating driven (STRICT)
  // =================================================
  if (moodKey === "topRated") {
    if (rating >= 4.6) score += 6
    else if (rating >= 4.3) score += 4
    else if (rating >= 4.0) score += 2
    else score = 0 // strict cutoff
  }

  // =================================================
  // KEYWORD + CATEGORY BASED MOODS
  // =================================================
  const keywords = PRODUCT_MOODS[moodKey]?.keywords || []

  // Keyword matches (strong signal)
  keywords.forEach(word => {
    if (name.includes(word)) score += 3
  })

  // Category signal (weaker but important)
  if (keywords.length && category.includes(keywords[0])) {
    score += 2
  }

  // Generic electronics bias (helps messy data)
  if (
    (moodKey === "gaming" || moodKey === "work") &&
    category.includes("electronics")
  ) {
    score += 1
  }

  return score
}
