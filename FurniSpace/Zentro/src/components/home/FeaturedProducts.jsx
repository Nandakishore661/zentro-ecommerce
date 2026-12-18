
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Heart, ShoppingCart, ArrowRight } from "lucide-react";

import { getFeaturedProducts } from "../../services/productService";
import { useCart } from "../../context/CartContext";

import "./FeaturedProducts.css";

function FeaturedProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [wishlist, setWishlist] = useState([]);

  const { addToCart } = useCart();

  useEffect(() => {
    let active = true;

    async function loadFeaturedProducts() {
      try {
        setLoading(true);
        setError("");

        const data = await getFeaturedProducts();

        if (active) {
          setProducts(data);
        }
      } catch (error) {
        console.error("Featured products loading failed:", error);

        if (active) {
          setError("Unable to load featured products.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadFeaturedProducts();

    return () => {
      active = false;
    };
  }, []);

  const toggleWishlist = (productId) => {
    setWishlist((previous) =>
      previous.includes(productId)
        ? previous.filter((id) => id !== productId)
        : [...previous, productId]
    );
  };

  const handleAddToCart = (product) => {
    if (!product.inStock) return;

    addToCart(product, 1);
    alert(`${product.name} added to your cart!`);
  };

  return (
    <section className="featured-section">
      <div className="featured-container">
        <div className="featured-header">
          <div>
            <span className="featured-eyebrow">
              HANDPICKED FOR YOU
            </span>

            <h2 className="featured-heading">
              Featured <span>Products.</span>
            </h2>

            <p className="featured-description">
              Explore popular picks selected for quality,
              style and everyday value.
            </p>
          </div>

          <Link to="/shop" className="featured-view-all">
            View All Products
            <ArrowRight size={18} />
          </Link>
        </div>

        {loading ? (
          <p className="featured-description">
            Loading featured products...
          </p>
        ) : error ? (
          <p className="featured-description">{error}</p>
        ) : products.length === 0 ? (
          <p className="featured-description">
            No featured products available yet.
          </p>
        ) : (
          <div className="featured-grid">
            {products.map((product, index) => (
              <motion.article
                className="featured-card"
                key={product.id}
                initial={{ opacity: 0, y: 25 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{
                  duration: 0.45,
                  delay: index * 0.1,
                }}
              >
                <div className="featured-image-wrapper">
                  <Link to={`/shop/${product.id}`}>
                    <img
                      src={product.image}
                      alt={product.name}
                      className="featured-image"
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src =
                          "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=800&q=85";
                      }}
                    />
                  </Link>

                  {product.oldPrice > product.price && (
                    <span className="featured-sale-label">
                      SALE
                    </span>
                  )}

                  <button
                    type="button"
                    className="featured-wishlist"
                    aria-label={`Add ${product.name} to wishlist`}
                    onClick={() => toggleWishlist(product.id)}
                  >
                    <Heart
                      size={19}
                      fill={
                        wishlist.includes(product.id)
                          ? "currentColor"
                          : "none"
                      }
                    />
                  </button>

                  <button
                    type="button"
                    className="featured-cart-button"
                    disabled={!product.inStock}
                    onClick={() => handleAddToCart(product)}
                  >
                    <ShoppingCart size={17} />
                    {product.inStock ? "Add to Cart" : "Out of Stock"}
                  </button>
                </div>

                <div className="featured-product-info">
                  <span className="featured-product-category">
                    {product.category}
                  </span>

                  <Link
                    to={`/shop/${product.id}`}
                    className="product-name-link"
                  >
                    <h3>{product.name}</h3>
                  </Link>

                  <div className="featured-price">
                    <strong>
                      ₹{product.price.toLocaleString("en-IN")}
                    </strong>

                    {product.oldPrice > product.price && (
                      <del>
                        ₹{product.oldPrice.toLocaleString("en-IN")}
                      </del>
                    )}
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default FeaturedProducts;
