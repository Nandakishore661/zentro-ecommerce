
import { Link, useNavigate } from "react-router-dom";
import { Heart, Trash2, ShoppingCart, ArrowRight } from "lucide-react";

import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";

import { useWishlist } from "../context/WishlistContext";
import { useCart } from "../context/CartContext";

import "./Wishlist.css";

function Wishlist() {
  const navigate = useNavigate();

  const {
    wishlistItems,
    wishlistLoading,
    wishlistError,
    removeProductFromWishlist,
  } = useWishlist();

  const { addToCart } = useCart();

  const handleRemove = async (wishlistId) => {
    try {
      await removeProductFromWishlist(wishlistId);
    } catch (error) {
      alert(error.message);
    }
  };

  const handleAddToCart = (product) => {
    addToCart(product, 1);
    navigate("/cart");
  };

  return (
    <>
      <Navbar />

      <main className="wishlist-page">
        <div className="wishlist-container">

          <div className="wishlist-heading">
            <div>
              <span className="wishlist-eyebrow">YOUR COLLECTION</span>
              <h1>My Wishlist</h1>
              <p>
                Your favourite products, all in one place.
              </p>
            </div>

            <div className="wishlist-count">
              <Heart size={18} />
              <span>{wishlistItems.length} Items</span>
            </div>
          </div>

          {wishlistLoading ? (
            <div className="wishlist-message">
              Loading your wishlist...
            </div>
          ) : wishlistError ? (
            <div className="wishlist-message wishlist-error">
              {wishlistError}
              <button onClick={() => window.location.reload()}>
                Try Again
              </button>
            </div>
          ) : wishlistItems.length === 0 ? (
            <div className="wishlist-empty">
              <Heart size={48} strokeWidth={1.3} />
              <h2>Your wishlist is empty</h2>
              <p>
                Save products you love and find them here anytime.
              </p>
              <Link to="/shop" className="wishlist-shop-btn">
                Explore Products <ArrowRight size={17} />
              </Link>
            </div>
          ) : (
            <div className="wishlist-grid">
              {wishlistItems.map((item) => {
                const product = item.product;

                return (
                  <article className="wishlist-card" key={item.id}>
                    <Link
                      to={`/shop/${product.id}`}
                      className="wishlist-image"
                    >
                      <img
                        src={product.image}
                        alt={product.name}
                      />
                    </Link>

                    <button
                      className="wishlist-remove"
                      onClick={() => handleRemove(item.id)}
                      aria-label="Remove from wishlist"
                      title="Remove from wishlist"
                    >
                      <Trash2 size={17} />
                    </button>

                    <div className="wishlist-product-info">
                      <span className="wishlist-category">
                        {product.category}
                      </span>

                      <Link
                        to={`/shop/${product.id}`}
                        className="wishlist-product-name"
                      >
                        {product.name}
                      </Link>

                      <div className="wishlist-price">
                        <strong>₹{Number(product.price).toLocaleString("en-IN")}</strong>

                        {product.old_price && (
                          <del>
                            ₹{Number(product.old_price).toLocaleString("en-IN")}
                          </del>
                        )}
                      </div>

                      <button
                        className="wishlist-cart-btn"
                        onClick={() => handleAddToCart(product)}
                        disabled={!product.in_stock}
                      >
                        <ShoppingCart size={17} />
                        {product.in_stock ? "Add to Cart" : "Out of Stock"}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          <div className="wishlist-continue">
            <Link to="/shop">
              Continue Shopping <ArrowRight size={16} />
            </Link>
          </div>

        </div>
      </main>

      <Footer />
    </>
  );
}

export default Wishlist;
