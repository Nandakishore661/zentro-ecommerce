
import { useState } from "react";
import { Link } from "react-router-dom";

import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";

import { useCart } from "../context/CartContext";

import {
  createOrder,
  createRazorpayOrder,
  verifyRazorpayPayment,
} from "../services/checkoutService";

import "./Checkout.css";

// =========================
// LOAD RAZORPAY CHECKOUT
// =========================

function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const script = document.createElement("script");

    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);

    document.body.appendChild(script);
  });
}


function Checkout() {
  const {
    cartItems,
    cartCount,
    cartSubtotal,
    refreshCart,
  } = useCart();

  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [completedOrder, setCompletedOrder] = useState(null);

  const token = localStorage.getItem("zentro_access");

  // =========================
  // RAZORPAY PAYMENT
  // =========================

  const openRazorpayCheckout = async (
    order,
    customerDetails,
    accessToken
  ) => {
    const scriptLoaded = await loadRazorpayScript();

    if (!scriptLoaded) {
      throw new Error(
        "Unable to load Razorpay Checkout. Please check your internet connection."
      );
    }

    const paymentOrder = await createRazorpayOrder(
      order.id,
      accessToken
    );

    return new Promise((resolve, reject) => {
      const options = {
        key: paymentOrder.key_id,

        amount: paymentOrder.amount,

        currency: paymentOrder.currency,

        name: "Zentro",

        description: `Order ${paymentOrder.order_number}`,

        order_id: paymentOrder.razorpay_order_id,

        prefill: {
          name: customerDetails.full_name,
          email: customerDetails.email,
          contact: customerDetails.phone,
        },

        theme: {
          color: "#111111",
        },

        handler: async function (response) {
          try {
            const verification = await verifyRazorpayPayment(
              order.id,
              {
                razorpay_payment_id:
                  response.razorpay_payment_id,

                razorpay_order_id:
                  response.razorpay_order_id,

                razorpay_signature:
                  response.razorpay_signature,
              },
              accessToken
            );

            if (verification.payment_status !== "paid") {
              throw new Error(
                "Payment could not be verified. Please contact support."
              );
            }

            resolve({
              verification,
              order,
            });

          } catch (verificationError) {
            reject(verificationError);
          }
        },

        modal: {
          ondismiss: function () {
            reject(
              new Error(
                "Payment window was closed. Your order is still pending payment. You can retry payment from the order page."
              )
            );
          },
        },
      };

      const razorpay = new window.Razorpay(options);

      razorpay.on("payment.failed", function (response) {
        const description =
          response.error?.description ||
          "Payment failed. Please try again.";

        reject(new Error(description));
      });

      razorpay.open();
    });
  };


  // =========================
  // CHECKOUT FORM SUBMISSION
  // =========================

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");

    if (!token) {
      setError("Please log in before placing your order.");
      return;
    }

    if (cartItems.length === 0) {
      setError("Your cart is empty.");
      return;
    }

    const form = e.currentTarget;
    const formData = new FormData(form);

    const orderData = {
      full_name: formData.get("fullName").trim(),
      email: formData.get("email").trim(),
      phone: formData.get("phone").trim(),

      address_line1: formData.get("address").trim(),
      address_line2: formData.get("landmark").trim(),

      city: formData.get("city").trim(),
      state: formData.get("state").trim(),
      postal_code: formData.get("pincode").trim(),
      country: "India",

      payment_method:
        paymentMethod === "online" ? "razorpay" : "cod",
    };

    try {
      setLoading(true);

      // Create order in Django.
      const result = await createOrder(orderData, token);

      // =========================
      // CASH ON DELIVERY
      // =========================

      if (paymentMethod === "cod") {
        setCompletedOrder(result.order);

        await refreshCart();

        return;
      }

      // =========================
      // RAZORPAY ONLINE PAYMENT
      // =========================

      const paymentResult = await openRazorpayCheckout(
        result.order,
        orderData,
        token
      );

      // Payment verified successfully by Django.
      setCompletedOrder({
        ...paymentResult.order,
        payment_status:
          paymentResult.verification.payment_status,
        status:
          paymentResult.verification.order_status,
      });

      await refreshCart();

    } catch (err) {
      setError(
        err.message ||
        "Something went wrong. Please try again."
      );

    } finally {
      setLoading(false);
    }
  };


  // =========================
  // UI
  // =========================

  return (
    <>
      <Navbar />

      <main className="checkout-page">
        <div className="checkout-container">

          <div className="checkout-heading">
            <p>COMPLETE YOUR PURCHASE</p>
            <h1>Checkout</h1>
            <span>
              Enter your delivery and payment details.
            </span>
          </div>

          {cartItems.length === 0 && !completedOrder ? (

            <div className="checkout-empty">
              <h2>Your cart is empty</h2>
              <p>Add products before proceeding to checkout.</p>
              <Link to="/shop">Continue Shopping</Link>
            </div>

          ) : completedOrder ? (

            <div className="checkout-success">

              <h2>
                {completedOrder.payment_method === "cod"
                  ? "Order placed successfully!"
                  : "Payment successful!"}
              </h2>

              <p>Your order number:</p>

              <strong>
                {completedOrder.order_number}
              </strong>

              <p>
                Order total: ₹
                {Number(
                  completedOrder.total_amount
                ).toLocaleString("en-IN")}
              </p>

              <p>
                Order status: {completedOrder.status}
              </p>

              <p>
                Payment status: {completedOrder.payment_status}
              </p>

              {completedOrder.payment_method === "razorpay" && (
                <p className="payment-notice">
                  Your Razorpay payment has been verified successfully.
                </p>
              )}

              <Link to="/orders">View My Orders</Link>

              <Link to="/shop">Continue Shopping</Link>

            </div>

          ) : (

            <form
              className="checkout-layout"
              onSubmit={handleSubmit}
            >

              <section className="checkout-form-section">

                {/* CONTACT INFORMATION */}

                <div className="checkout-card">
                  <h2>01. Contact Information</h2>

                  <div className="checkout-field">
                    <label htmlFor="fullName">
                      Full Name
                    </label>

                    <input
                      id="fullName"
                      name="fullName"
                      type="text"
                      placeholder="Enter your full name"
                      required
                      minLength={3}
                    />
                  </div>

                  <div className="checkout-two-columns">

                    <div className="checkout-field">
                      <label htmlFor="email">
                        Email Address
                      </label>

                      <input
                        id="email"
                        name="email"
                        type="email"
                        placeholder="example@email.com"
                        required
                      />
                    </div>

                    <div className="checkout-field">
                      <label htmlFor="phone">
                        Phone Number
                      </label>

                      <input
                        id="phone"
                        name="phone"
                        type="tel"
                        placeholder="10-digit mobile number"
                        pattern="[6-9][0-9]{9}"
                        title="Enter a valid 10-digit Indian mobile number"
                        required
                      />
                    </div>

                  </div>
                </div>


                {/* DELIVERY ADDRESS */}

                <div className="checkout-card">
                  <h2>02. Delivery Address</h2>

                  <div className="checkout-field">
                    <label htmlFor="address">
                      House / Street Address
                    </label>

                    <textarea
                      id="address"
                      name="address"
                      rows="3"
                      placeholder="House number, street, area"
                      required
                    />
                  </div>

                  <div className="checkout-two-columns">

                    <div className="checkout-field">
                      <label htmlFor="city">City</label>

                      <input
                        id="city"
                        name="city"
                        type="text"
                        placeholder="Your city"
                        required
                      />
                    </div>

                    <div className="checkout-field">
                      <label htmlFor="state">State</label>

                      <input
                        id="state"
                        name="state"
                        type="text"
                        placeholder="Your state"
                        required
                      />
                    </div>

                  </div>

                  <div className="checkout-two-columns">

                    <div className="checkout-field">
                      <label htmlFor="pincode">
                        PIN Code
                      </label>

                      <input
                        id="pincode"
                        name="pincode"
                        type="text"
                        placeholder="6-digit PIN code"
                        pattern="[0-9]{6}"
                        title="Enter a valid 6-digit PIN code"
                        required
                      />
                    </div>

                    <div className="checkout-field">
                      <label htmlFor="landmark">
                        Landmark (Optional)
                      </label>

                      <input
                        id="landmark"
                        name="landmark"
                        type="text"
                        placeholder="Nearby landmark"
                      />
                    </div>

                  </div>
                </div>


                {/* PAYMENT METHOD */}

                <div className="checkout-card">
                  <h2>03. Payment Method</h2>

                  <label className="payment-option">
                    <input
                      type="radio"
                      name="payment"
                      value="cod"
                      checked={paymentMethod === "cod"}
                      onChange={(e) =>
                        setPaymentMethod(e.target.value)
                      }
                    />

                    <span>
                      <strong>Cash on Delivery</strong>
                      <small>
                        Pay when your order arrives.
                      </small>
                    </span>
                  </label>

                  <label className="payment-option">
                    <input
                      type="radio"
                      name="payment"
                      value="online"
                      checked={paymentMethod === "online"}
                      onChange={(e) =>
                        setPaymentMethod(e.target.value)
                      }
                    />

                    <span>
                      <strong>Online Payment</strong>
                      <small>
                        UPI, cards and net banking through Razorpay.
                      </small>
                    </span>
                  </label>

                  {paymentMethod === "online" && (
                    <p className="payment-notice">
                      Secure test payment powered by Razorpay.
                      Your order will be confirmed after payment verification.
                    </p>
                  )}

                </div>

              </section>


              {/* ORDER SUMMARY */}

              <aside className="checkout-summary">

                <h2>Order Summary</h2>

                <p className="checkout-item-count">
                  {cartCount} items in your order
                </p>

                <div className="checkout-summary-products">

                  {cartItems.map((item) => (
                    <div
                      className="checkout-summary-product"
                      key={item.id}
                    >

                      <img
                        src={item.image}
                        alt={item.name}
                      />

                      <div>
                        <strong>{item.name}</strong>
                        <span>Qty: {item.quantity}</span>
                      </div>

                      <strong>
                        ₹
                        {(
                          item.price * item.quantity
                        ).toLocaleString("en-IN")}
                      </strong>

                    </div>
                  ))}

                </div>

                <div className="checkout-total-row">
                  <span>Subtotal</span>

                  <strong>
                    ₹{cartSubtotal.toLocaleString("en-IN")}
                  </strong>
                </div>

                <div className="checkout-total-row">
                  <span>Shipping</span>
                  <span>Free</span>
                </div>

                <div className="checkout-grand-total">
                  <strong>Order Total</strong>

                  <strong>
                    ₹{cartSubtotal.toLocaleString("en-IN")}
                  </strong>
                </div>

                {error && (
                  <p
                    className="payment-notice"
                    role="alert"
                  >
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  className="checkout-submit-button"
                  disabled={loading}
                >
                  {loading
                    ? "Processing..."
                    : paymentMethod === "cod"
                      ? "Place Order"
                      : "Pay Now"}
                </button>

                <Link
                  to="/cart"
                  className="checkout-back-link"
                >
                  Back to Cart
                </Link>

                <p className="checkout-secure-note">
                  Your order details will be handled securely.
                </p>

              </aside>

            </form>
          )}

        </div>
      </main>

      <Footer />
    </>
  );
}

export default Checkout;
