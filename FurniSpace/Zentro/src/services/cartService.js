
import { API_ROOT_URL } from "../utils/constants";

const API_URL = `${API_ROOT_URL}/api/orders/cart`;

async function cartRequest(endpoint, token, options = {}) {
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
  });

  const data =
    response.status === 204 ? null : await response.json();

  if (!response.ok) {
    throw new Error(data?.detail || "Cart request failed");
  }

  return data;
}

export function getCart(token) {
  return cartRequest("/", token);
}

export function addToCart(productId, quantity, token) {
  return cartRequest("/items/", token, {
    method: "POST",
    body: JSON.stringify({
      product_id: productId,
      quantity,
    }),
  });
}

export function updateCartItem(itemId, quantity, token) {
  return cartRequest(`/items/${itemId}/`, token, {
    method: "PATCH",
    body: JSON.stringify({ quantity }),
  });
}

export function removeCartItem(itemId, token) {
  return cartRequest(`/items/${itemId}/`, token, {
    method: "DELETE",
  });
}

export function clearCart(token) {
  return cartRequest("/clear/", token, {
    method: "DELETE",
  });
}
