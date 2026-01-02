import React from "react"
import ReactDOM from "react-dom/client"
import App from "./App"
import "./index.css"

import { CartProvider } from "./context/CartContext"
import { AuthProvider } from "./context/AuthContext"
import { CompareProvider } from "./context/CompareContext"

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <AuthProvider>
      <CartProvider>
        <CompareProvider>
          <App />
        </CompareProvider>
      </CartProvider>
    </AuthProvider>
  </React.StrictMode>
)
