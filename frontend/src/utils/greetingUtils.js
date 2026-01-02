export const getTimeGreeting = (name = "") => {
  const hour = new Date().getHours()

  let greeting = "Hey"

  if (hour >= 5 && hour < 12) greeting = "Good morning"
  else if (hour >= 12 && hour < 17) greeting = "Good afternoon"
  else if (hour >= 17 && hour < 22) greeting = "Good evening"

  return name ? `${greeting}, ${name}` : greeting
}
