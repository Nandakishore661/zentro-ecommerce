
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";

import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import Pagination from "../components/products/Pagination";

import { getProducts, getCategories } from "../services/productService";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";

import "./Shop.css";

function Shop() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [searchTerm, setSearchTerm] = useState(
    searchParams.get("search") || ""
  );

  const [selectedCategory, setSelectedCategory] = useState(
    searchParams.get("category") || "All"
  );

  // Sync search and category when Navbar changes the URL.
useEffect(() => {
  setSearchTerm(searchParams.get("search") || "");
  setSelectedCategory(searchParams.get("category") || "All");
}, [searchParams]);

  const [sortBy, setSortBy] = useState("default");
  const [maxPrice, setMaxPrice] = useState(100000);
  const [currentPage, setCurrentPage] = useState(1);

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [totalProducts, setTotalProducts] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const productsPerPage = 12;

  const { addToCart } = useCart();

  const {
  wishlistItems,
  addProductToWishlist,
  removeProductFromWishlist,
  isInWishlist,
} = useWishlist();

  // Load available categories from Django.
  useEffect(() => {
    let active = true;

    async function loadCategories() {
      try {
        const data = await getCategories();

        if (active) setCategories(data);
      } catch (error) {
        console.error("Category loading failed:", error);
      }
    }

    loadCategories();

    return () => {
      active = false;
    };
  }, []);

  // Keep search and category in the browser URL.
  useEffect(() => {
    const params = {};

    if (searchTerm.trim()) {
      params.search = searchTerm.trim();
    }

    if (selectedCategory !== "All") {
      params.category = selectedCategory;
    }

    setSearchParams(params, { replace: true });
  }, [searchTerm, selectedCategory, setSearchParams]);

  // Reset pagination when filters or sorting change.
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, selectedCategory, sortBy, maxPrice]);

  // Load products from Django API.
  useEffect(() => {
    let active = true;

    async function loadProducts() {
      setLoading(true);
      setError("");

      try {
        const orderingMap = {
          default: "",
          newest: "-created_at",
          "price-low": "price",
          "price-high": "-price",
          name: "name",
        };

        const data = await getProducts({
          page: currentPage,
          pageSize: productsPerPage,
          search: searchTerm,
          category: selectedCategory,
          ordering: orderingMap[sortBy],
          maxPrice,
        });

        if (!active) return;

        setProducts(data.results);
        setTotalProducts(data.count);
      } catch (error) {
        if (!active) return;

        console.error("Product loading failed:", error);

        setError(
          "Unable to load products. Please check whether Django is running."
        );

        setProducts([]);
        setTotalProducts(0);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadProducts();

    return () => {
      active = false;
    };
  }, [
    currentPage,
    searchTerm,
    selectedCategory,
    sortBy,
    maxPrice,
  ]);

  const totalPages = Math.ceil(totalProducts / productsPerPage);

  const startIndex =
    totalProducts === 0 ? 0 : (currentPage - 1) * productsPerPage;

  // Add or remove a product from the Wishlist.
  const handleWishlistToggle = async (product) => {
  try {
    if (isInWishlist(product.id)) {
      const wishlistItem = wishlistItems.find(
        (item) => Number(item.product.id) === Number(product.id)
      );

      if (wishlistItem) {
        await removeProductFromWishlist(wishlistItem.id);
      }
    } else {
      await addProductToWishlist(product.id);
    }
  } catch (error) {
    console.error("Wishlist update failed:", error);
    alert(error.message || "Unable to update Wishlist.");
  }
};

  // Add product to Cart.
  const handleAddToCart = (product) => {
    if (!product.inStock) return;

    addToCart(product, 1);
    alert(`${product.name} added to your cart!`);
  };

  // Clear all filters.
  const clearFilters = () => {
    setSearchTerm("");
    setSelectedCategory("All");
    setMaxPrice(100000);
    setSortBy("default");
    setCurrentPage(1);
  };

  return (
    <>
      <Navbar />

      <main className="shop-page">
        <section className="shop-header">
          <div className="shop-header-content">
            <p className="shop-eyebrow">THE ZENTRO COLLECTION</p>

            <h1>Explore Our Products</h1>

            <p>
              Discover thoughtfully selected products for
              your everyday lifestyle.
            </p>
          </div>
        </section>

        <section className="shop-container">
          <div className="shop-toolbar">
            <div className="shop-results">
              <h2>All Products</h2>

              <p>
                Showing{" "}
                {totalProducts === 0 ? 0 : startIndex + 1}
                {" - "}
                {Math.min(
                  startIndex + products.length,
                  totalProducts
                )}
                {" of "}
                {totalProducts} products
              </p>
            </div>

            <div className="shop-controls">
              <input
                type="text"
                className="shop-search"
                placeholder="Search products..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />

              <select
                className="shop-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="default">Sort By: Default</option>
                <option value="newest">Newest First</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="name">Name: A to Z</option>
              </select>
            </div>
          </div>

          <div className="shop-category-filters">
            <button
              className={selectedCategory === "All" ? "active" : ""}
              onClick={() => setSelectedCategory("All")}
            >
              All Products
            </button>

            {categories.map((category) => (
              <button
                key={category}
                className={
                  selectedCategory === category ? "active" : ""
                }
                onClick={() => setSelectedCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>

          <div className="shop-price-filter">
            <label htmlFor="max-price">
              Maximum Price: ₹{maxPrice.toLocaleString("en-IN")}
            </label>

            <input
              id="max-price"
              type="range"
              min="500"
              max="100000"
              step="500"
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
            />
          </div>

          {loading ? (
            <div className="shop-empty-state">
              <h2>Loading products...</h2>
              <p>Please wait while we retrieve products from Zentro.</p>
            </div>
          ) : error ? (
            <div className="shop-empty-state">
              <h2>Something went wrong</h2>
              <p>{error}</p>
              <button onClick={() => setCurrentPage(1)}>
                Try Again
              </button>
            </div>
          ) : products.length > 0 ? (
            <div className="shop-products-grid">
              {products.map((product) => (
                <article
                  className="shop-product-card"
                  key={product.id}
                >
                  <div className="shop-product-image">
                    <Link
                      to={`/shop/${product.id}`}
                      className="product-details-link"
                      aria-label={`View ${product.name}`}
                    >
                      <img
                        src={product.image}
                        alt={product.name}
                        loading="lazy"
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src =
                            "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=800&q=85";
                        }}
                      />
                    </Link>

                    {product.featured && (
                      <span className="product-badge">
                        Featured
                      </span>
                    )}

                    <button
                      type="button"
                      className={`wishlist-button ${
                        isInWishlist(product.id) ? "selected" : ""
                      }`}
                      onClick={() => handleWishlistToggle(product)}
                      aria-label={
                        isInWishlist(product.id)
                          ? "Remove from Wishlist"
                          : "Add to Wishlist"
                      }
                    >
                      {isInWishlist(product.id) ? "♥" : "♡"}
                    </button>
                  </div>

                  <div className="shop-product-info">
                    <p className="product-category">
                      {product.category}
                    </p>

                    <Link
                      to={`/shop/${product.id}`}
                      className="product-name-link"
                    >
                      <h3>{product.name}</h3>
                    </Link>

                    <p className="product-description">
                      {product.description}
                    </p>

                    <div className="product-price-row">
                      <span className="product-price">
                        ₹{product.price.toLocaleString("en-IN")}
                      </span>

                      {product.oldPrice > product.price && (
                        <span className="product-old-price">
                          ₹{product.oldPrice.toLocaleString("en-IN")}
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      className="add-to-cart-button"
                      disabled={!product.inStock}
                      onClick={() => handleAddToCart(product)}
                    >
                      {product.inStock ? "Add to Cart" : "Out of Stock"}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="shop-empty-state">
              <h2>No products found</h2>

              <p>
                Try another search term or select a different category.
              </p>

              <button onClick={clearFilters}>
                Clear Filters
              </button>
            </div>
          )}

          {!loading && !error && (
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
            />
          )}
        </section>
      </main>

      <Footer />
    </>
  );
}

export default Shop;
