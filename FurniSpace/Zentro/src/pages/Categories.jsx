
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";

import { getCategories } from "../services/productService";

import "./Categories.css";

const categoryImages = [
  {
    keywords: ["kitchen", "appliance"],
    image:
      "https://images.unsplash.com/photo-1556911220-bff31c812dba?w=900&q=85",
  },
  {
    keywords: ["bag", "backpack"],
    image:
      "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=900&q=85",
  },
  {
    keywords: ["sport", "fitness"],
    image:
      "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=900&q=85",
  },
  {
    keywords: ["cloth", "fashion", "apparel"],
    image:
      "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=900&q=85",
  },
  {
    keywords: ["electronic", "mobile", "computer"],
    image:
      "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=900&q=85",
  },
  {
    keywords: ["beauty", "personal care"],
    image:
      "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=900&q=85",
  },
  {
    keywords: ["home", "living", "furniture"],
    image:
      "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=900&q=85",
  },
  {
    keywords: ["watch", "accessories"],
    image:
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=900&q=85",
  },
  {
    keywords: ["book", "stationery"],
    image:
      "https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=900&q=85",
  },
  {
    keywords: ["toy", "baby", "kids"],
    image:
      "https://images.unsplash.com/photo-1558877385-81a1e8e7a9c9?w=900&q=85",
  },
];

function getCategoryImage(category, index) {
  const normalizedCategory = category.toLowerCase();

  const matchedImage = categoryImages.find((item) =>
    item.keywords.some((keyword) =>
      normalizedCategory.includes(keyword)
    )
  );

  return matchedImage?.image || categoryImages[index % categoryImages.length].image;
}

function Categories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadCategories() {
      try {
        const data = await getCategories();

        if (active) {
          setCategories(data);
        }
      } catch (err) {
        console.error("Categories loading failed:", err);

        if (active) {
          setError("Unable to load categories. Please try again.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadCategories();

    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <Navbar />

      <main className="categories-page">
        <section className="categories-hero">
          <div className="categories-hero-content">
            <span>EXPLORE ZENTRO</span>
            <h1>Shop by Category</h1>
            <p>
              Discover products selected for your everyday
              lifestyle. Find exactly what you are looking for.
            </p>

            <Link to="/shop" className="categories-shop-btn">
              Explore All Products
            </Link>
          </div>
        </section>

        <section className="categories-container">
          <div className="categories-heading">
            <span>OUR COLLECTION</span>
            <h2>Explore Categories</h2>
            <p>Choose a category to discover its products.</p>
          </div>

          {loading ? (
            <div className="categories-message">
              Loading categories...
            </div>
          ) : error ? (
            <div className="categories-message">
              <p>{error}</p>
            </div>
          ) : categories.length > 0 ? (
            <div className="categories-grid">
              {categories.map((category, index) => (
                <Link
                  to={`/shop?category=${encodeURIComponent(category)}`}
                  className="category-card"
                  key={category}
                  style={{
                    backgroundImage: `url("${getCategoryImage(category, index)}")`,
                  }}
                >
                  <span className="category-card-number">
                    {String(index + 1).padStart(2, "0")}
                  </span>

                  <div className="category-card-overlay">
                    <h3>{category}</h3>

                    <span className="category-explore">
                      Explore Collection <span>→</span>
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="categories-message">
              No categories are available.
            </div>
          )}
        </section>
      </main>

      <Footer />
    </>
  );
}

export default Categories;
