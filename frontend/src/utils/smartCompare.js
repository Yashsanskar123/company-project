export function generateSmartReasons(p1, p2) {
  const reasons = {
    [p1.id]: [],
    [p2.id]: []
  }

  const price1 = Number(p1.price)
  const price2 = Number(p2.price)

  const rating1 = Number(p1.rating)
  const rating2 = Number(p2.rating)

  const count1 = Number(p1.rating_count || 0)
  const count2 = Number(p2.rating_count || 0)

  // ⭐ Higher Rating
  if (rating1 > rating2) {
    reasons[p1.id].push("⭐ Higher customer rating")
  } else if (rating2 > rating1) {
    reasons[p2.id].push("⭐ Higher customer rating")
  }

  // 💰 Cheaper Option
  if (price1 < price2) {
    reasons[p1.id].push("💰 More affordable option")
  } else if (price2 < price1) {
    reasons[p2.id].push("💰 More affordable option")
  }

  // 👥 Trusted by more buyers
  if (count1 > count2) {
    reasons[p1.id].push("👥 Trusted by more buyers")
  } else if (count2 > count1) {
    reasons[p2.id].push("👥 Trusted by more buyers")
  }

  // 🎯 Value for Money
  const value1 = rating1 / price1
  const value2 = rating2 / price2

  if (value1 > value2) {
    reasons[p1.id].push("🎯 Better value for money")
  } else if (value2 > value1) {
    reasons[p2.id].push("🎯 Better value for money")
  }

  // ⚠️ Overpriced
  if (price1 > price2 && rating1 <= rating2) {
    reasons[p1.id].push("⚠️ Slightly overpriced for its rating")
  }
  if (price2 > price1 && rating2 <= rating1) {
    reasons[p2.id].push("⚠️ Slightly overpriced for its rating")
  }

  return reasons
}
