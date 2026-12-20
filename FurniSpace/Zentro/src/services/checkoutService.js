
import { API_ROOT_URL } from "../utils/constants";

const API_URL = `${API_ROOT_URL}/api/orders`;
const AUTH_API_URL = `${API_ROOT_URL}/api/accounts`;

// =========================
// HANDLE API RESPONSE
// =========================

async function handleResponse(response, fallbackMessage) {
  let data;

  try {
    data = await response.json();
  } catch {
    data = {};
  }

  if (!response.ok) {
    const message =
      typeof data === "object"
        ? Object.entries(data)
            .map(([key, value]) => {
              const text = Array.isArray(value)
                ? value
                    .map((item) =>
                      typeof item === "string"
                        ? item
                        : JSON.stringify(item)
                    )
                    .join(" ")
                : typeof value === "string"
                  ? value
                  : JSON.stringify(value);

              return `${key}: ${text}`;
            })
            .join("\n")
        : fallbackMessage;

    throw new Error(message || fallbackMessage);
  }

  return data;
}

// =========================
// REFRESH ACCESS TOKEN
// =========================

async function refreshAccessToken() {
  const refreshToken = localStorage.getItem("zentro_refresh");

  if (!refreshToken) {
    throw new Error("Your session has expired. Please log in again.");
  }

  const response = await fetch(
    `${AUTH_API_URL}/token/refresh/`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        refresh: refreshToken,
      }),
    }
  );

  const data = await handleResponse(
    response,
    "Unable to refresh your session. Please log in again."
  );

  if (!data.access) {
    throw new Error("Access token was not returned. Please log in again.");
  }

  // Save the new access token
  localStorage.setItem("zentro_access", data.access);

  // Save rotated refresh token if the backend returns one
  if (data.refresh) {
    localStorage.setItem("zentro_refresh", data.refresh);
  }

  return data.access;
}

// =========================
// AUTHENTICATED API REQUEST
// =========================

async function authenticatedRequest(
  url,
  options = {},
  token,
  fallbackMessage = "Something went wrong."
) {
  const currentToken =
    token || localStorage.getItem("zentro_access");

  if (!currentToken) {
    throw new Error("Please log in to continue.");
  }

  const makeRequest = (accessToken) => {
    return fetch(url, {
      ...options,
      headers: {
        ...(options.headers || {}),
        Authorization: `Bearer ${accessToken}`,
      },
    });
  };

  // First request
  let response = await makeRequest(currentToken);

  // If access token expired, refresh and retry once
  if (response.status === 401) {
    try {
      const newAccessToken = await refreshAccessToken();

      response = await makeRequest(newAccessToken);
    } catch (error) {
      localStorage.removeItem("zentro_access");
      localStorage.removeItem("zentro_refresh");

      throw new Error(
        error.message || "Your session has expired. Please log in again."
      );
    }
  }

  return handleResponse(response, fallbackMessage);
}

// =========================
// CREATE CHECKOUT ORDER
// =========================

export async function createOrder(orderData, token) {
  return authenticatedRequest(
    `${API_URL}/checkout/`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(orderData),
    },
    token,
    "Unable to place your order."
  );
}

// =========================
// CREATE RAZORPAY ORDER
// =========================

export async function createRazorpayOrder(orderId, token) {
  return authenticatedRequest(
    `${API_URL}/${orderId}/razorpay/create/`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
    },
    token,
    "Unable to create Razorpay payment order."
  );
}

// =========================
// VERIFY RAZORPAY PAYMENT
// =========================

export async function verifyRazorpayPayment(
  orderId,
  paymentData,
  token
) {
  return authenticatedRequest(
    `${API_URL}/${orderId}/razorpay/verify/`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(paymentData),
    },
    token,
    "Unable to verify Razorpay payment."
  );
}

// =========================
// GET CUSTOMER ORDERS
// =========================

export async function getOrders(token) {
  return authenticatedRequest(
    `${API_URL}/`,
    {},
    token,
    "Unable to load orders."
  );
}

// =========================
// GET ORDER DETAILS
// =========================

export async function getOrderById(orderId, token) {
  return authenticatedRequest(
    `${API_URL}/${orderId}/`,
    {},
    token,
    "Unable to load order."
  );
}

// =========================
// CANCEL CUSTOMER ORDER
// =========================

export async function cancelOrder(orderId, token) {
  return authenticatedRequest(
    `${API_URL}/${orderId}/cancel/`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
    },
    token,
    "Unable to cancel your order."
  );
}
