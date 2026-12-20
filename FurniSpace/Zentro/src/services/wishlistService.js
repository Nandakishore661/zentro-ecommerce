
import { API_ROOT_URL } from "../utils/constants";

const API_URL = `${API_ROOT_URL}/api/products`;

const getHeaders = (token) => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${token}`,
});

// Get all wishlist products
export const getWishlist = async (token) => {
  const response = await fetch(`${API_URL}/wishlist/`, {
    method: "GET",
    headers: getHeaders(token),
  });

  if (!response.ok) {
    throw new Error("Unable to load wishlist");
  }

  const data = await response.json();
  return data.results || data;
};

// Add product to wishlist
export const addToWishlist = async (productId, token) => {
  const response = await fetch(`${API_URL}/wishlist/`, {
    method: "POST",
    headers: getHeaders(token),
    body: JSON.stringify({
      product_id: productId,
    }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || "Unable to add product to wishlist");
  }

  return await response.json();
};

// Remove product from wishlist
export const removeFromWishlist = async (wishlistId, token) => {
  const response = await fetch(`${API_URL}/wishlist/${wishlistId}/`, {
    method: "DELETE",
    headers: getHeaders(token),
  });

  if (!response.ok) {
    throw new Error("Unable to remove product from wishlist");
  }

  return true;
};
