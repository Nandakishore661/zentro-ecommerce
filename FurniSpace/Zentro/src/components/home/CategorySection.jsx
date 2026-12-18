
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import "./CategorySection.css";

const categories = [
  {
    id: 1,
    name: "Electronics",
    subtitle: "Technology for everyday life",
    image:
      "https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=900&q=85",
    count: "Explore electronics",
  },
  {
    id: 2,
    name: "Fashion",
    subtitle: "Style that speaks for you",
    image:
      "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=900&q=85",
    count: "Explore fashion",
  },
  {
    id: 3,
    name: "Home & Living",
    subtitle: "Make your space beautiful",
    image:
      "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=900&q=85",
    count: "Explore home",
  },
  {
    id: 4,
    name: "Accessories",
    subtitle: "Complete your everyday look",
    image:
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=85",
    count: "Explore accessories",
  },
];

function CategorySection() {
  return (
    <section className="category-section">
      <div className="category-container">

        {/* SECTION HEADER */}
        <div className="category-header">
          <div>
            <span className="category-eyebrow">
              DISCOVER ZENTRO
            </span>

            <h2 className="category-heading">
              Shop by <span>Category.</span>
            </h2>

            <p className="category-description">
              Explore our carefully selected collections
              and find everything you need in one place.
            </p>
          </div>

          <a href="/shop" className="category-view-all">
            View All Products
            <ArrowUpRight size={18} />
          </a>
        </div>

        {/* CATEGORY GRID */}
        <div className="category-grid">
          {categories.map((category, index) => (
            <motion.a
              href={`/shop?category=${encodeURIComponent(category.name)}`}
              className="category-card"
              key={category.id}
              initial={{ opacity: 0, y: 25 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{
                duration: 0.5,
                delay: index * 0.1,
              }}
            >
              <img
                src={category.image}
                alt={category.name}
                className="category-image"
                loading="lazy"
              />

              <div className="category-overlay" />

              <div className="category-card-content">
                <div>
                  <span className="category-subtitle">
                    {category.subtitle}
                  </span>

                  <h3>{category.name}</h3>

                  <span className="category-explore">
                    {category.count}
                  </span>
                </div>

                <span className="category-arrow">
                  <ArrowUpRight size={20} />
                </span>
              </div>
            </motion.a>
          ))}
        </div>

      </div>
    </section>
  );
}

export default CategorySection;
