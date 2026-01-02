import { BrowserRouter, Routes, Route } from "react-router-dom"
import MainLayout from "./layout/MainLayout/MainLayout"
import Home from "./pages/Home/Home"
import Products from "./pages/Products/Products"
import Cart from "./pages/Cart/Cart"
import ProductDetails from "./pages/ProductDetails/ProductDetails"
import Checkout from "./pages/Checkout/Checkout"
import OrderSuccess from "./pages/OrderSuccess/OrderSuccess"
import AuthPage from "./pages/Auth/AuthPage"
import Orders from "./pages/Orders/Orders"
import Explore from "./pages/Explore"
import OrderDetails from "./pages/OrderDetails"
import Home1 from "./pages/Home1/Home1"
import SearchResults from "./pages/SearchResults/SearchResults"
import About from "./pages/About/About"
import Returns from "./pages/Returns/Returns"
import Privacy from "./pages/Privacy/Privacy"
import Terms from "./pages/Terms/Terms"
import Contact from "./pages/Contact/Contact"
import Explore1 from "./pages/Explore1/Explore1"
import Compare from "./pages/Compare/Compare"

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/products" element={<Products />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/products/:id" element={<ProductDetails />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/order-success" element={<OrderSuccess />} />
          <Route path="/auth" element={<AuthPage />} />
          <Route path="/orders" element={<Orders />} />

          {/* ✅ ORDER DETAILS ROUTE (ADDED) */}
          <Route path="/orders/:orderId" element={<OrderDetails />} />

          <Route path="/explore" element={<Explore />} />
          <Route path="/home-test" element={<Home1 />} />
          <Route path="/search" element={<SearchResults />} />
          <Route path="/about" element={<About />} />
          <Route path="/returns" element={<Returns />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/explore1" element={<Explore1 />} />
          <Route path="/compare" element={<Compare />} />


        </Route>
      </Routes>
    </BrowserRouter>
  )
}
