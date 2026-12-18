
import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";

import {
  Search,
  Heart,
  ShoppingCart,
  UserRound,
  Menu,
  X,
  LogOut,
  ChevronDown,
  Package,
} from "lucide-react";

import { useCart } from "../../context/CartContext";
import { useAuth } from "../../context/AuthContext";
import { useWishlist } from "../../context/WishlistContext";

import "./Navbar.css";

function Navbar() {
  const [search, setSearch] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [logoError, setLogoError] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  const { cartCount } = useCart();
  const { user, isAuthenticated, logout } = useAuth();
  const { wishlistCount } = useWishlist();

  const navLinks = [
    { name: "Home", href: "/" },
    { name: "Shop", href: "/shop" },
    { name: "Categories", href: "/categories" },
    { name: "Deals", href: "/deals" },
  ];

  const handleSearch = (e) => {
    e.preventDefault();

    const searchValue = search.trim();

    if (searchValue) {
      navigate(`/shop?search=${encodeURIComponent(searchValue)}`);
      setMenuOpen(false);
    }
  };

  const handleLogout = () => {
    logout();
    setAccountOpen(false);
    setMenuOpen(false);
    navigate("/");
  };

  const closeAccount = () => {
    setAccountOpen(false);
    setMenuOpen(false);
  };

  const isActiveLink = (href) => {
    if (href === "/") {
      return location.pathname === "/";
    }

    return (
      location.pathname === href ||
      location.pathname.startsWith(`${href}/`)
    );
  };

  return (
    <header className="zentro-navbar">
      <div className="navbar-container">

        {/* ZENTRO LOGO */}
        <Link
          to="/"
          className="navbar-logo"
          onClick={() => setMenuOpen(false)}
          aria-label="Zentro Home"
        >
          {!logoError ? (
            <img
              src="/zentro-logo.png"
              alt="Zentro - Shop Smart, Live Better"
              className="zentro-logo-image"
              onError={() => setLogoError(true)}
            />
          ) : (
            <span className="zentro-logo-fallback">
              ZEN<span>TRO</span>
            </span>
          )}
        </Link>

        {/* NAVIGATION */}
        <nav className={`navbar-links ${menuOpen ? "active" : ""}`}>
          {navLinks.map((link) => (
            <Link
              key={link.name}
              to={link.href}
              className={`nav-link ${
                isActiveLink(link.href) ? "active" : ""
              }`}
              onClick={() => setMenuOpen(false)}
            >
              {link.name}
            </Link>
          ))}
        </nav>

        {/* SEARCH */}
        <form className="navbar-search" onSubmit={handleSearch}>
          <Search size={18} />

          <input
            type="text"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <button type="submit">Search</button>
        </form>

        {/* ACTION ICONS */}
        <div className="navbar-actions">

          {/* WISHLIST */}
          <Link
            to="/wishlist"
            className="navbar-icon"
            aria-label="Wishlist"
            onClick={() => setMenuOpen(false)}
          >
            <Heart size={22} />

            {wishlistCount > 0 && (
              <span className="icon-badge">
                {wishlistCount > 99 ? "99+" : wishlistCount}
              </span>
            )}
          </Link>

          {/* CART */}
          <Link
            to="/cart"
            className="navbar-icon"
            aria-label={`Shopping cart with ${cartCount} items`}
            onClick={() => setMenuOpen(false)}
          >
            <ShoppingCart size={21} />

            <span className="icon-badge">
              {cartCount > 99 ? "99+" : cartCount}
            </span>
          </Link>

          {/* AUTHENTICATED USER */}
          {isAuthenticated ? (
            <div className="navbar-account">
              <button
                type="button"
                className="navbar-login"
                onClick={() => setAccountOpen(!accountOpen)}
              >
                <UserRound size={18} />
                <span>{user?.username || "Account"}</span>
                <ChevronDown size={15} />
              </button>

              {accountOpen && (
                <div className="account-dropdown">
                  <p className="account-welcome">
                    Welcome, {user?.username || "User"}
                  </p>

                  <Link
                    to="/orders"
                    className="account-orders"
                    onClick={closeAccount}
                  >
                    <Package size={17} />
                    My Orders
                  </Link>

                  <Link
                    to="/profile"
                    className="account-orders"
                    onClick={closeAccount}
                  >
                    <UserRound size={17} />
                    My Profile
                  </Link>

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="account-logout"
                  >
                    <LogOut size={17} />
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link
              to="/login"
              className="navbar-login"
              onClick={() => setMenuOpen(false)}
            >
              <UserRound size={17} />
              <span>Login</span>
            </Link>
          )}
        </div>

        {/* MOBILE MENU */}
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation"
        >
          {menuOpen ? <X size={25} /> : <Menu size={25} />}
        </button>

      </div>
    </header>
  );
}

export default Navbar;
