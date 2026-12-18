
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  getOrders,
  cancelOrder,
} from "../services/checkoutService";

import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import "./Orders.css";

function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancelLoading, setCancelLoading] = useState(null);
  const [successMessage, setSuccessMessage] = useState("");
  const [cancelError, setCancelError] = useState("");

  useEffect(() => {
    fetchOrders();
  }, []);

  // =========================
  // FETCH ORDERS
  // =========================

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("zentro_access");

      if (!token) {
        setError("Please log in to view your orders.");
        return;
      }

      const response = await getOrders(token);
      const orderData = response?.data ?? response;

      setOrders(
        Array.isArray(orderData)
          ? orderData
          : orderData?.results || []
      );
    } catch (err) {
      console.error("Orders API error:", err);

      setError(
        err.message ||
        "Unable to load your orders. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // =========================
  // CANCEL ORDER
  // =========================

  const handleCancelOrder = async (order) => {
  const confirmed = window.confirm(
    "Are you sure you want to cancel this order?"
  );

  if (!confirmed) return;

  try {
    setCancelLoading(order.id);
    setCancelError("");
    setSuccessMessage("");

    const token = localStorage.getItem("zentro_access");

    if (!token) {
      throw new Error("Please log in again.");
    }

    const response = await cancelOrder(order.id, token);

    setSuccessMessage(
      response.message || "Order cancelled successfully."
    );

    await fetchOrders();

  } catch (err) {
    setCancelError(
      err.message || "Unable to cancel this order."
    );
  } finally {
    setCancelLoading(null);
  }
};

  // =========================
  // HELPERS
  // =========================

  const formatPrice = (price) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(Number(price || 0));
  };

  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const getStatusClass = (status) => {
    return String(status || "pending").toLowerCase();
  };

  const canCancelOrder = (order) => {
    return (
      ["pending", "confirmed"].includes(
        String(order.status || "").toLowerCase()
      ) &&
      order.payment_status !== "paid" &&
      !(
        order.payment_method === "razorpay" &&
        order.razorpay_order_id
      )
    );
  };

  // =========================
  // UI
  // =========================

  return (
    <>
      <Navbar />

      <main className="orders-page">
        <div className="orders-container">

          {/* HEADER */}
          <div className="orders-header">
            <div>
              <p className="orders-eyebrow">YOUR ACCOUNT</p>
              <h1>My Orders</h1>
              <p className="orders-subtitle">
                Track and manage your purchases.
              </p>
            </div>

            <Link to="/shop" className="orders-shop-btn">
              Continue Shopping
            </Link>
          </div>

          {/* SUCCESS MESSAGE */}
          {successMessage && (
            <div className="orders-message">
              <p>{successMessage}</p>
            </div>
          )}

          {/* CANCEL ERROR */}
          {cancelError && (
            <div className="orders-message orders-error">
              <p>{cancelError}</p>

              <button onClick={() => setCancelError("")}>
                Dismiss
              </button>
            </div>
          )}

          {/* LOADING */}
          {loading && (
            <div className="orders-message">
              <div className="orders-loader"></div>
              <p>Loading your orders...</p>
            </div>
          )}

          {/* ERROR */}
          {!loading && error && (
            <div className="orders-message orders-error">
              <h3>Something went wrong</h3>
              <p>{error}</p>

              <button onClick={fetchOrders}>
                Try Again
              </button>
            </div>
          )}

          {/* EMPTY ORDERS */}
          {!loading && !error && orders.length === 0 && (
            <div className="orders-empty">
              <div className="orders-empty-icon">📦</div>

              <h2>No orders yet</h2>

              <p>
                You haven't placed any orders. Start shopping
                and your purchases will appear here.
              </p>

              <Link to="/shop" className="orders-shop-btn">
                Explore Products
              </Link>
            </div>
          )}

          {/* ORDERS LIST */}
          {!loading && !error && orders.length > 0 && (
            <div className="orders-list">

              <div className="orders-count">
                {orders.length}{" "}
                {orders.length === 1 ? "Order" : "Orders"}
              </div>

              {orders.map((order) => (
                <article className="order-card" key={order.id}>

                  {/* ORDER HEADER */}
                  <div className="order-card-header">

                    <div className="order-info">
                      <span>ORDER NUMBER</span>
                      <strong>
                        {order.order_number || `#${order.id}`}
                      </strong>
                    </div>

                    <div className="order-info">
                      <span>ORDER DATE</span>
                      <strong>
                        {formatDate(order.created_at)}
                      </strong>
                    </div>

                    <div className="order-info">
                      <span>TOTAL AMOUNT</span>
                      <strong>
                        {formatPrice(order.total_amount)}
                      </strong>
                    </div>

                    <div className="order-status">
                      <span
                        className={`status-badge ${getStatusClass(
                          order.status
                        )}`}
                      >
                        {order.status || "Pending"}
                      </span>
                    </div>

                  </div>

                  {/* ORDER PRODUCTS */}
                  <div className="order-products">

                    {order.items?.map((item) => (
                      <div
                        className="order-product"
                        key={item.id}
                      >
                        <div className="order-product-image">
                          {item.product_image ? (
                            <img
                              src={item.product_image}
                              alt={item.product_name}
                            />
                          ) : (
                            <span>📦</span>
                          )}
                        </div>

                        <div className="order-product-details">
                          <h3>{item.product_name}</h3>

                          <p>
                            Quantity: {item.quantity}
                          </p>

                          <strong>
                            {formatPrice(item.line_total)}
                          </strong>
                        </div>
                      </div>
                    ))}

                  </div>

                  {/* ORDER FOOTER */}
                  <div className="order-card-footer">

                    <div className="order-payment">
                      <span>
                        Payment: {order.payment_method || "N/A"}
                      </span>

                      <span>
                        Payment Status: {order.payment_status || "Pending"}
                      </span>
                    </div>

                    <div className="order-total">
                      Total: {formatPrice(order.total_amount)}
                    </div>

                    <div className="order-action-buttons">

                      {/* VIEW DETAILS */}
                      <Link
                        to={`/orders/${order.id}`}
                        className="orders-shop-btn order-view-details-btn"
                      >
                        View Details →
                      </Link>

                      {/* CANCEL ORDER */}
                      {canCancelOrder(order) && (
                        <button
                          type="button"
                          className="order-cancel-btn"
                          onClick={() => handleCancelOrder(order)}
                          disabled={cancelLoading === order.id}
                        >
                          {cancelLoading === order.id
                            ? "Cancelling..."
                            : "Cancel Order"}
                        </button>
                      )}

                    </div>

                  </div>

                </article>
              ))}

            </div>
          )}

        </div>
      </main>

      <Footer />
    </>
  );
}

export default Orders;
