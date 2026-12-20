
import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";

import { useAuth } from "./AuthContext";
import { API_ROOT_URL } from "../utils/constants";

const WishlistContext = createContext(null);

const API_URL = `${API_ROOT_URL}/api/products`;

export function WishlistProvider({ children }) {
  const { accessToken, isAuthenticated, loading, refreshSession } = useAuth();

  const [wishlistItems, setWishlistItems] = useState([]);
  const [wishlistLoading, setWishlistLoading] = useState(false);
  const [wishlistError, setWishlistError] = useState("");

  const authorizedRequest = async (url, options = {}) => {
    let token = accessToken;

    const sendRequest = (currentToken) =>
      fetch(url, {
        ...options,
        headers: {
          "Content-Type": "application/json",
          ...options.headers,
          Authorization: `Bearer ${currentToken}`,
        },
      });

    let response = await sendRequest(token);

    if (response.status === 401) {
      token = await refreshSession();
      response = await sendRequest(token);
    }

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || "Wishlist request failed");
    }

    if (response.status === 204) return null;

    return response.json();
  };

  const refreshWishlist = useCallback(async () => {
    if (!accessToken || !isAuthenticated) {
      setWishlistItems([]);
      return;
    }

    try {
      setWishlistLoading(true);
      setWishlistError("");

      const data = await authorizedRequest(`${API_URL}/wishlist/`);

      setWishlistItems(data.results || data);
    } catch (error) {
      setWishlistError(error.message);
    } finally {
      setWishlistLoading(false);
    }
  }, [accessToken, isAuthenticated, refreshSession]);

  useEffect(() => {
    if (loading) return;

    if (isAuthenticated && accessToken) {
      refreshWishlist();
    } else {
      setWishlistItems([]);
      setWishlistError("");
    }
  }, [loading, isAuthenticated, accessToken, refreshWishlist]);

  const addProductToWishlist = async (productId) => {
    const data = await authorizedRequest(`${API_URL}/wishlist/`, {
      method: "POST",
      body: JSON.stringify({ product_id: productId }),
    });

    await refreshWishlist();
    return data;
  };

  const removeProductFromWishlist = async (wishlistId) => {
    await authorizedRequest(`${API_URL}/wishlist/${wishlistId}/`, {
      method: "DELETE",
    });

    await refreshWishlist();
  };

  const isInWishlist = (productId) =>
    wishlistItems.some(
      (item) => Number(item.product.id) === Number(productId)
    );

  return (
    <WishlistContext.Provider
      value={{
        wishlistItems,
        wishlistCount: wishlistItems.length,
        wishlistLoading,
        wishlistError,
        addProductToWishlist,
        removeProductFromWishlist,
        isInWishlist,
        refreshWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);

  if (!context) {
    throw new Error("useWishlist must be used inside WishlistProvider");
  }

  return context;
}
