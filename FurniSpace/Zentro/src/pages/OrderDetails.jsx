
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getOrderById } from "../services/checkoutService";

import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import "./OrderDetails.css";

function OrderDetails() {
  const { orderId } = useParams();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ORDER TRACKING STEPS
  const statuses = [
    {
      key: "pending",
      label: "Order Placed",
      description: "Your order has been received successfully.",
      icon: "✓",
    },
    {
      key: "confirmed",
      label: "Order Confirmed",
      description: "Your order has been confirmed.",
      icon: "✓",
    },
    {
      key: "processing",
      label: "Processing",
      description: "Your items are being prepared.",
      icon: "⚙",
    },
    {
      key: "shipped",
      label: "Shipped",
      description: "Your order is on its way.",
      icon: "➤",
    },
    {
      key: "delivered",
      label: "Delivered",
      description: "Your order has been delivered.",
      icon: "✓",
    },
  ];

  // FETCH ORDER DETAILS
  useEffect(() => {
    const fetchOrder = async () => {
      try {
        setLoading(true);
        setError("");

        const token = localStorage.getItem("zentro_access");

        if (!token) {
          setError("Please log in to view this order.");
          return;
        }

        const response = await getOrderById(orderId, token);

        setOrder(response?.data ?? response);
      } catch (err) {
        console.error("Order details error:", err);

        setError(
          err.message ||
            "Unable to load order details. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [orderId]);

  // FORMAT PRICE
  const formatPrice = (price) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(Number(price || 0));

  // FORMAT DATE
  const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // CURRENT ORDER STATUS
  const currentStatus = String(
    order?.status || "pending"
  ).toLowerCase();

  const currentIndex = statuses.findIndex(
    (item) => item.key === currentStatus
  );

  const isCancelled = currentStatus === "cancelled";

  // ESTIMATED DELIVERY DATE
  const getEstimatedDelivery = () => {
    if (!order?.created_at) return null;

    const deliveryDate = new Date(order.created_at);

    if (Number.isNaN(deliveryDate.getTime())) return null;

    // Demo estimate: 5 days after order placement
    deliveryDate.setDate(deliveryDate.getDate() + 5);

    return deliveryDate.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  // DELIVERY MESSAGE
  const getDeliveryMessage = () => {
    if (currentStatus === "delivered") {
      return "Your order has been delivered successfully.";
    }

    if (currentStatus === "shipped") {
      return "Your order is on its way.";
    }

    if (currentStatus === "processing") {
      return "Your order is being prepared.";
    }

    if (currentStatus === "confirmed") {
      return "Your order has been confirmed and is being scheduled.";
    }

    return "Your order has been placed successfully.";
  };

  const isUnknownStatus = currentIndex === -1 && !isCancelled;

  // TRACKING PROGRESS
  const progressPercentage =
    currentIndex >= 0
      ? (currentIndex / (statuses.length - 1)) * 100
      : 0;

  return (
    <>
      <Navbar />

      <main className="order-details-page">
        <div className="order-details-container">
          <Link to="/orders" className="order-details-back">
            ← Back to My Orders
          </Link>

          {/* LOADING */}
          {loading && (
            <div className="order-details-message">
              Loading order details...
            </div>
          )}

          {/* ERROR */}
          {!loading && error && (
            <div className="order-details-message order-details-error">
              <h2>Unable to load order</h2>
              <p>{error}</p>
              <Link to="/orders">Return to My Orders</Link>
            </div>
          )}

          {!loading && !error && order && (
            <>
              {/* ORDER HEADER */}
              <div className="order-details-heading">
                <div>
                  <p className="order-details-eyebrow">
                    ORDER INFORMATION
                  </p>

                  <h1>Order Details</h1>

                  <p>
                    Order #{order.order_number || order.id}
                  </p>
                </div>

                <span
                  className={`order-details-status ${currentStatus}`}
                >
                  {currentStatus}
                </span>
              </div>

              {/* ORDER TRACKING */}
              <section className="order-tracking-card">
                <div className="order-tracking-heading">
                  <div>
                    <p className="order-details-eyebrow">
                      DELIVERY PROGRESS
                    </p>

                    <h2>Order Tracking</h2>
                  </div>

                  {!isCancelled && !isUnknownStatus && (
                    <span className="tracking-current-status">
                      {statuses[currentIndex]?.label}
                    </span>
                  )}
                </div>

                {/* CANCELLED ORDER */}
                {isCancelled ? (
                  <div className="order-cancelled-message">
  <div className="cancelled-icon">✕</div>

  <div>
    <h3>Your Order Has Been Cancelled</h3>

    <p>
      This order has been successfully cancelled.
      It will not proceed through delivery.
    </p>

    <p>
      Please check the payment information below
      for the current payment status.
    </p>
  </div>
</div>
                ) : isUnknownStatus ? (
                  <div className="order-tracking-unknown">
                    <h3>Order Status: {currentStatus}</h3>

                    <p>
                      Your order status is being updated.
                      Please check again later.
                    </p>
                  </div>
                ) : (
                  <>
                    {/* PROGRESS SUMMARY */}
                    <div className="tracking-progress-summary">
                      <div>
                        <span>Tracking Progress</span>
                        <strong>
                          {Math.round(progressPercentage)}%
                        </strong>
                      </div>

                      <div className="tracking-progress-bar">
                        <div
                          className="tracking-progress-fill"
                          style={{
                            width: `${progressPercentage}%`,
                          }}
                        />
                      </div>
                    </div>

                    {/* TIMELINE */}
                    <div className="order-timeline">
                      {statuses.map((item, index) => {
                        const completed = index <= currentIndex;
                        const active = index === currentIndex;

                        return (
                          <div
                            className={`order-timeline-step ${
                              completed ? "completed" : ""
                            } ${active ? "active" : ""}`}
                            key={item.key}
                          >
                            <div className="order-timeline-marker">
                              {completed ? item.icon : index + 1}
                            </div>

                            <div className="order-timeline-content">
                              <strong>{item.label}</strong>

                              <span>{item.description}</span>

                              <small>
                                {active
                                  ? "Current Status"
                                  : completed
                                  ? "Completed"
                                  : "Awaiting"}
                              </small>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </>
                )}
              </section>

              {/* ESTIMATED DELIVERY */}
              {!isCancelled && (
                <section className="estimated-delivery-card">
                  <div className="estimated-delivery-icon">
                    🚚
                  </div>

                  <div className="estimated-delivery-content">
                    <p>ESTIMATED DELIVERY</p>

                    <h2>
                      {currentStatus === "delivered"
                        ? "Delivered"
                        : getEstimatedDelivery() || "Date unavailable"}
                    </h2>

                    <span>{getDeliveryMessage()}</span>
                  </div>
                </section>
              )}

              {/* PRODUCTS */}
              <section className="order-details-card">
                <h2>Products Ordered</h2>

                {order.items?.length > 0 ? (
                  order.items.map((item) => (
                    <div
                      className="order-details-product"
                      key={item.id}
                    >
                      <div className="order-details-image">
                        {item.product_image ? (
                          <img
                            src={item.product_image}
                            alt={item.product_name}
                          />
                        ) : (
                          <span>📦</span>
                        )}
                      </div>

                      <div className="order-details-product-info">
                        <h3>{item.product_name}</h3>

                        <p>Quantity: {item.quantity}</p>

                        <p>
                          Price: {formatPrice(item.product_price)}
                        </p>
                      </div>

                      <strong>
                        {formatPrice(item.line_total)}
                      </strong>
                    </div>
                  ))
                ) : (
                  <p>No product information available.</p>
                )}
              </section>

              {/* ADDRESS AND PAYMENT */}
              <div className="order-details-grid">
                {/* DELIVERY ADDRESS */}
                <section className="order-details-card">
                  <h2>Delivery Address</h2>

                  <p>
                    <strong>{order.full_name}</strong>
                  </p>

                  <p>{order.address_line1}</p>

                  {order.address_line2 && (
                    <p>{order.address_line2}</p>
                  )}

                  <p>
                    {order.city}, {order.state} - {order.postal_code}
                  </p>

                  <p>{order.country}</p>

                  <p>Phone: {order.phone}</p>

                  <p>Email: {order.email}</p>
                </section>

                {/* PAYMENT INFORMATION */}
                <section className="order-details-card">
                  <h2>Payment Information</h2>

                  <div className="order-detail-row">
                    <span>Payment Method</span>
                    <strong>
                      {order.payment_method || "N/A"}
                    </strong>
                  </div>

                  <div className="order-detail-row">
                    <span>Payment Status</span>
                    <strong>
                      {order.payment_status || "Pending"}
                    </strong>
                  </div>

                  {order.razorpay_payment_id && (
                    <div className="order-detail-row">
                      <span>Transaction ID</span>
                      <strong>
                        {order.razorpay_payment_id}
                      </strong>
                    </div>
                  )}

                  <div className="order-detail-row">
                    <span>Order Date</span>
                    <strong>
                      {formatDate(order.created_at)}
                    </strong>
                  </div>

                  <div className="order-detail-row">
                    <span>Subtotal</span>
                    <strong>
                      {formatPrice(order.subtotal)}
                    </strong>
                  </div>

                  <div className="order-detail-row">
                    <span>Shipping</span>
                    <strong>
                      {formatPrice(order.shipping_fee)}
                    </strong>
                  </div>

                  <div className="order-detail-row order-detail-total">
                    <span>Total Amount</span>
                    <strong>
                      {formatPrice(order.total_amount)}
                    </strong>
                  </div>
                </section>
              </div>

              {/* FOOTER */}
              <div className="order-details-footer">
                <Link to="/shop" className="orders-shop-btn">
                  Continue Shopping
                </Link>
              </div>
            </>
          )}
        </div>
      </main>

      <Footer />
    </>
  );
}

export default OrderDetails;
