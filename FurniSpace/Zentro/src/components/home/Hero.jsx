
import { motion } from "framer-motion";
import {
  ArrowRight,
  Truck,
  ShieldCheck,
  PackageCheck,
} from "lucide-react";

import "./Hero.css";

function Hero() {
  return (
    <section className="zentro-hero">
      <div className="hero-container">

        {/* LEFT CONTENT */}
        <motion.div
          className="hero-content"
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7 }}
        >
          <span className="hero-eyebrow">
            LIMITED TIME COLLECTION
          </span>

          <h1 className="hero-title">
            Shop More,
            <br />
            <span>Save More!</span>
          </h1>

          <p className="hero-description">
            Discover amazing deals on your favorite
            products. Explore quality fashion, lifestyle
            essentials and the latest electronics.
          </p>

          {/* BENEFITS */}
          <div className="hero-benefits">

            <div className="hero-benefit">
              <ShieldCheck size={22} />

              <div>
                <strong>Best Prices</strong>
                <span>Guaranteed</span>
              </div>
            </div>

            <div className="hero-benefit">
              <PackageCheck size={22} />

              <div>
                <strong>Secure Shopping</strong>
                <span>Easy Checkout</span>
              </div>
            </div>

            <div className="hero-benefit">
              <Truck size={22} />

              <div>
                <strong>Fast Delivery</strong>
                <span>To Your Doorstep</span>
              </div>
            </div>

          </div>

          {/* SHOP BUTTON */}
          <a href="/shop" className="hero-btn">
            Explore Collection
            <ArrowRight size={18} />
          </a>
        </motion.div>

        {/* RIGHT IMAGE */}
        <motion.div
          className="hero-visual"
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, delay: 0.15 }}
        >

          <img
            src="https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=1200&q=90"
            alt="Premium fashion handbag collection"
            className="hero-main-image"
          />

          {/* SALE BADGE */}
          <div className="hero-sale-badge">
            <span>UP TO</span>
            <strong>50%</strong>
            <span>OFF</span>
          </div>

        </motion.div>

      </div>
    </section>
  );
}

export default Hero;
