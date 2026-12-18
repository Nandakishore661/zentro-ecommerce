
import { BrowserRouter, Routes, Route } from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";
import { WishlistProvider } from "./context/WishlistContext";

import ProtectedRoute from "./components/ProtectedRoute";

import Home from "./pages/Home";
import Shop from "./pages/Shop";
import Categories from "./pages/Categories";
import Deals from "./pages/Deals";
import ProductDetails from "./pages/ProductDetails";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Wishlist from "./pages/Wishlist";
import Orders from "./pages/Orders";
import OrderDetails from "./pages/OrderDetails";
import Profile from "./pages/Profile";

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <WishlistProvider>
          <BrowserRouter>
            <Routes>

              {/* PUBLIC PAGES */}
              <Route path="/" element={<Home />} />

              <Route path="/shop" element={<Shop />} />

              <Route path="/categories" element={<Categories />} />

              <Route path="/deals" element={<Deals />} />

              <Route
                path="/shop/:productId"
                element={<ProductDetails />}
              />

              <Route path="/cart" element={<Cart />} />

              <Route path="/login" element={<Login />} />

              <Route path="/register" element={<Register />} />

              <Route path="/wishlist" element={<Wishlist />} />

              {/* PROTECTED PAGES */}
              <Route element={<ProtectedRoute />}>

                <Route path="/checkout" element={<Checkout />} />

                <Route path="/orders" element={<Orders />} />

                <Route
                  path="/orders/:orderId"
                  element={<OrderDetails />}
                />

                <Route path="/profile" element={<Profile />} />

              </Route>

            </Routes>
          </BrowserRouter>
        </WishlistProvider>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;
