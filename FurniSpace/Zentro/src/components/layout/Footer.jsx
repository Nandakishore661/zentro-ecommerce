
import "./Footer.css";

function Footer() {
  return (
    <footer className="zentro-footer">
      <div className="footer-container">
        <div className="footer-main">

          <div className="footer-brand">
            <h2>ZENTRO<span>.</span></h2>

            <p>
              Discover quality products, everyday essentials
              and a better shopping experience.
            </p>

            <div className="footer-socials">
              <a href="https://www.instagram.com/" target="_blank" rel="noreferrer">
                Instagram
              </a>

              <a href="https://www.facebook.com/" target="_blank" rel="noreferrer">
                Facebook
              </a>
            </div>
          </div>

          <div className="footer-links">
            <h3>Explore</h3>
            <a href="/">Home</a>
            <a href="/shop">Shop</a>
            <a href="/shop">Categories</a>
            <a href="/shop">New Arrivals</a>
          </div>

          <div className="footer-links">
            <h3>Customer Service</h3>
            <a href="#">Contact Us</a>
            <a href="#">Shipping Information</a>
            <a href="#">Returns & Refunds</a>
            <a href="#">FAQs</a>
          </div>

          <div className="footer-newsletter">
            <h3>Stay Updated</h3>
            <p>Discover new arrivals and special offers.</p>

            <a href="mailto:support@zentro.com" className="footer-shop-link">
              Contact Us →
            </a>
          </div>

        </div>

        <div className="footer-bottom">
          <p>
            © {new Date().getFullYear()} Zentro. All rights reserved.
          </p>

          <span>Designed for everyday living.</span>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
