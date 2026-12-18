
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import {
  getProductById,
} from "../services/productService";

import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";

import "./ProductDetails.css";
import { useCart } from "../context/CartContext";

function ProductDetails() {
  const { productId } = useParams();
  const navigate = useNavigate();

  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch product details from Django API
  useEffect(() => {
    let isMounted = true;

    async function loadProduct() {
      try {
        setLoading(true);
        setError("");
        setProduct(null);
        setQuantity(1);

        const data = await getProductById(productId);

        if (isMounted) {
          setProduct(data);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || "Unable to load product.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadProduct();

    return () => {
      isMounted = false;
    };
  }, [productId]);

  // Loading screen
  if (loading) {
    return (
      <>
        <Navbar />
        <main className="product-not-found">
          <h2>Loading Product...</h2>
          <p>Please wait while we fetch product details.</p>
        </main>
        <Footer />
      </>
    );
  }

  // Product not found or API error
  if (error || !product) {
    return (
      <>
        <Navbar />

        <main className="product-not-found">
          <h1>
            {error ? "Unable to Load Product" : "Product Not Found"}
          </h1>

          <p>
            {error ||
              "The product you're looking for is unavailable."}
          </p>

          <Link to="/shop" className="details-back-button">
            Back to Shop
          </Link>
        </main>

        <Footer />
      </>
    );
  }

  const availableStock = Number(product.stock ?? 0);

  const currentPrice = Number(product.price);
  const oldPrice = Number(product.oldPrice);

  const hasDiscount =
    oldPrice > currentPrice && currentPrice > 0;

  const handleAddToCart = () => {
    if (availableStock <= 0 || quantity > availableStock) {
      return;
    }

    addToCart(product, quantity);
    alert(`${product.name} added to cart!`);
  };

  const handleBuyNow = () => {
    if (availableStock <= 0 || quantity > availableStock) {
      return;
    }

    addToCart(product, quantity);
    navigate("/cart");
  };

  return (
    <>
      <Navbar />

      <main className="product-details-page">
        <div className="product-details-container">

          {/* Breadcrumb */}
          <div className="details-breadcrumb">
            <Link to="/">Home</Link>
            <span>/</span>
            <Link to="/shop">Shop</Link>
            <span>/</span>
            <span>{product.category}</span>
          </div>

          <section className="product-details-layout">

            {/* Product Image */}
            <div className="details-image-wrapper">
              <img
                src={product.image}
                alt={product.name}
                className="details-main-image"
                onError={(event) => {
                  event.currentTarget.style.display = "none";
                }}
              />
            </div>

            {/* Product Information */}
            <div className="details-information">

              <p className="details-category">
                {product.category}
              </p>

              <h1>{product.name}</h1>

              <p className="details-sku">
                SKU: {product.sku || product.id}
              </p>

              {/* Price */}
              <div className="details-price">
                <span className="details-current-price">
                  ₹{currentPrice.toLocaleString("en-IN")}
                </span>

                {hasDiscount && (
                  <>
                    <span className="details-old-price">
                      ₹{oldPrice.toLocaleString("en-IN")}
                    </span>

                    <span className="details-discount">
                      {Math.round(
                        ((oldPrice - currentPrice) / oldPrice) * 100
                      )}
                      % OFF
                    </span>
                  </>
                )}
              </div>

              <div className="details-divider" />

              {/* Description */}
              <h3>Product Description</h3>

              <p className="details-description">
                {product.description ||
                  `Discover the ${product.name} at Zentro. Designed to bring quality, convenience and value to your everyday life.`}
              </p>

              {/* Stock */}
              <div className="details-stock">
                <span
                  className={
                    availableStock > 0
                      ? "stock-available"
                      : "stock-unavailable"
                  }
                >
                  {availableStock > 0
                    ? "In Stock"
                    : "Out of Stock"}
                </span>

                {availableStock > 0 && (
                  <span className="stock-count">
                    {availableStock} available
                  </span>
                )}
              </div>

              {/* Quantity */}
              <div className="details-quantity">
                <span>Quantity</span>

                <div className="quantity-control">

                  <button
                    type="button"
                    onClick={() =>
                      setQuantity((current) =>
                        Math.max(1, current - 1)
                      )
                    }
                    disabled={quantity <= 1}
                    aria-label="Decrease quantity"
                  >
                    −
                  </button>

                  <span>{quantity}</span>

                  <button
                    type="button"
                    onClick={() =>
                      setQuantity((current) =>
                        Math.min(availableStock, current + 1)
                      )
                    }
                    disabled={quantity >= availableStock}
                    aria-label="Increase quantity"
                  >
                    +
                  </button>

                </div>
              </div>

              {/* Action Buttons */}
              <div className="details-actions">

                <button
                  type="button"
                  className="details-cart-button"
                  onClick={handleAddToCart}
                  disabled={availableStock === 0}
                >
                  Add to Cart
                </button>

                <button
                  type="button"
                  className="details-buy-button"
                  onClick={handleBuyNow}
                  disabled={availableStock === 0}
                >
                  Buy Now
                </button>

              </div>

              {/* Benefits */}
              <div className="details-benefits">

                <div>
                  <strong>Quality Products</strong>
                  <span>Carefully selected products</span>
                </div>

                <div>
                  <strong>Secure Shopping</strong>
                  <span>A simple shopping experience</span>
                </div>

                <div>
                  <strong>Customer Support</strong>
                  <span>We're here to help</span>
                </div>

              </div>
            </div>
          </section>

          {/* More Information */}
          <section className="details-more-info">

            <h2>Product Information</h2>

            <div className="details-info-row">
              <span>Product Name</span>
              <strong>{product.name}</strong>
            </div>

            <div className="details-info-row">
              <span>Category</span>
              <strong>{product.category}</strong>
            </div>

            <div className="details-info-row">
              <span>Product Code</span>
              <strong>{product.sku || product.id}</strong>
            </div>

          </section>

        </div>
      </main>

      <Footer />
    </>
  );
}

export default ProductDetails;
