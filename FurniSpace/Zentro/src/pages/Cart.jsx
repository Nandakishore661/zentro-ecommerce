
import { Link } from "react-router-dom";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import { useCart } from "../context/CartContext";
import "./Cart.css";

function Cart() {
  const {
    cartItems,
    cartCount,
    cartSubtotal,
    increaseQuantity,
    decreaseQuantity,
    removeFromCart,
    clearCart,
  } = useCart();

  return (
    <>
      <Navbar />

      <main className="cart-page">
        <div className="cart-container">
          <div className="cart-heading">
            <p>YOUR SHOPPING BAG</p>
            <h1>Shopping Cart</h1>
            <span>{cartCount} items in your cart</span>
          </div>

          {cartItems.length === 0 ? (
            <div className="cart-empty">
              <h2>Your cart is empty</h2>
              <p>Discover something you'll love at Zentro.</p>
              <Link to="/shop">Continue Shopping</Link>
            </div>
          ) : (
            <div className="cart-layout">
              <section className="cart-products">
                {cartItems.map((item) => (
                  <article className="cart-product" key={item.id}>
                    <Link to={`/shop/${encodeURIComponent(item.id)}`}>
                      <img src={item.image} alt={item.name} />
                    </Link>

                    <div className="cart-product-info">
                      <p>{item.category}</p>

                      <Link
                        to={`/shop/${encodeURIComponent(item.id)}`}
                        className="cart-product-name"
                      >
                        {item.name}
                      </Link>

                      <strong>
                        ₹{item.price.toLocaleString("en-IN")}
                      </strong>

                      <div className="cart-quantity">
                        <button
                          onClick={() => decreaseQuantity(item.id)}
                          aria-label="Decrease quantity"
                        >
                          −
                        </button>

                        <span>{item.quantity}</span>

                        <button
                          onClick={() => increaseQuantity(item.id)}
                          disabled={item.quantity >= Number(item.stock ?? 10)}
                          aria-label="Increase quantity"
                        >
                          +
                        </button>
                      </div>

                      <button
                        className="cart-remove"
                        onClick={() => removeFromCart(item.id)}
                      >
                        Remove
                      </button>
                    </div>

                    <strong className="cart-item-total">
                      ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                    </strong>
                  </article>
                ))}

                <button className="cart-clear" onClick={clearCart}>
                  Clear Cart
                </button>
              </section>

              <aside className="cart-summary">
                <h2>Order Summary</h2>

                <div>
                  <span>Items</span>
                  <span>{cartCount}</span>
                </div>

                <div>
                  <span>Subtotal</span>
                  <span>
                    ₹{cartSubtotal.toLocaleString("en-IN")}
                  </span>
                </div>

                <div>
                  <span>Shipping</span>
                  <span>Calculated at checkout</span>
                </div>

                <div className="cart-total">
                  <strong>Total</strong>
                  <strong>
                    ₹{cartSubtotal.toLocaleString("en-IN")}
                  </strong>
                </div>

                <Link to="/checkout" className="cart-checkout">
  Proceed to Checkout
</Link>

                <Link to="/shop" className="cart-continue">
                  Continue Shopping
                </Link>
              </aside>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </>
  );
}

export default Cart;
