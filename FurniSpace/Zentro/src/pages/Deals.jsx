
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";

import { getProducts } from "../services/productService";

import "./Deals.css";

function Deals() {
  const [deals, setDeals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadDeals() {
      try {
        setLoading(true);
        setError("");

        const data = await getProducts({
          page: 1,
          pageSize: 500,
        });

        if (!active) return;

        const allProducts = data.results || [];

        const discountedProducts = allProducts.filter(
          (product) =>
            Number(product.oldPrice) > Number(product.price)
        );

        setDeals(discountedProducts);
      } catch (err) {
        console.error("Deals loading failed:", err);

        if (active) {
          setError("Unable to load deals. Please try again.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadDeals();

    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <Navbar />

      <main className="deals-page">
        <section className="deals-hero">
          <div>
            <span>EXCLUSIVE OFFERS</span>
            <h1>Discover Amazing Deals</h1>
            <p>
              Find great products at special prices.
              Explore our latest discounted collection.
            </p>

            <Link to="/shop" className="deals-shop-btn">
              Explore All Products
            </Link>
          </div>
        </section>

        <section className="deals-container">
          <div className="deals-heading">
            <span>LIMITED-TIME OFFERS</span>
            <h2>Special Deals</h2>
            <p>Products currently available at discounted prices.</p>
          </div>

          {loading ? (
            <div className="deals-message">Loading deals...</div>
          ) : error ? (
            <div className="deals-message">{error}</div>
          ) : deals.length > 0 ? (
            <div className="deals-grid">
              {deals.map((product) => {
                const discount = Math.round(
                  ((Number(product.oldPrice) - Number(product.price)) /
                    Number(product.oldPrice)) *
                    100
                );

                return (
                  <article className="deal-card" key={product.id}>
                    <Link
                      to={`/shop/${product.id}`}
                      className="deal-image"
                    >
                      <img
                        src={product.image}
                        alt={product.name}
                        loading="lazy"
                      />
                      <span className="deal-discount">
                        {discount}% OFF
                      </span>
                    </Link>

                    <div className="deal-info">
                      <p>{product.category}</p>

                      <Link to={`/shop/${product.id}`}>
                        <h3>{product.name}</h3>
                      </Link>

                      <div className="deal-prices">
                        <strong>
                          ₹{Number(product.price).toLocaleString("en-IN")}
                        </strong>

                        <del>
                          ₹{Number(product.oldPrice).toLocaleString("en-IN")}
                        </del>
                      </div>

                      <Link
                        to={`/shop/${product.id}`}
                        className="deal-view-btn"
                      >
                        View Product
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="deals-message">
              <h3>No active deals right now</h3>
              <p>Please check back later for special offers.</p>
              <Link to="/shop" className="deals-shop-btn">
                Browse Products
              </Link>
            </div>
          )}
        </section>
      </main>

      <Footer />
    </>
  );
}

export default Deals;
