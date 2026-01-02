export const EXPLORE1_CONFIG = {
  "new-launch": {
    heroTitle: "New Launches",
    heroSubtitle: "Fresh arrivals you shouldn’t miss",
    sections: [
      {
        id: "latest",
        title: "Latest Products",
        query: { sort: "new" }
      },
      {
        id: "trending",
        title: "Trending Now",
        query: { sort: "trending" }
      }
    ]
  },

  blockbuster: {
    heroTitle: "Blockbuster Sale",
    heroSubtitle: "Mega deals for a limited time",
    sections: [
      {
        id: "top-deals",
        title: "Top Deals Today",
        query: { discount: "high" }
      },
      {
        id: "ending-soon",
        title: "Ending Soon",
        query: { urgency: true }
      }
    ]
  },

  winter: {
    heroTitle: "Winter Specials",
    heroSubtitle: "Everything you need this winter",
    sections: [
      {
        id: "stay-warm",
        title: "Stay Warm",
        query: { tag: "winter" }
      },
      {
        id: "home-heating",
        title: "Home Heating",
        query: { category: "Home & Kitchen" }
      }
    ]
  },

  budget: {
    heroTitle: "Under ₹99",
    heroSubtitle: "Best value home essentials",
    sections: [
      {
        id: "best-value",
        title: "Best Value Picks",
        query: { max_price: 99 }
      },
      {
        id: "top-rated",
        title: "Top Rated Under ₹99",
        query: { max_price: 99, rating: 4 }
      }
    ]
  }
}
