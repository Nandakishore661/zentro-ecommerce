
import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";

import { useAuth } from "./AuthContext";

import {
  getCart,
  addToCart as addCartItem,
  updateCartItem,
  removeCartItem,
  clearCart as clearServerCart,
} from "../services/cartService";

const CartContext = createContext(null);

const STORAGE_KEY = "zentro-cart";

function mapServerCart(data) {
  return (data.items || []).map((item) => ({
    ...item.product,
    id: item.product,
    name: item.product_name,
    image: item.product_image,
    price: Number(item.product_price),
    quantity: item.quantity,
    stock: item.product_stock,
    cartItemId: item.id,
  }));
}

export function CartProvider({ children }) {
  const { accessToken, isAuthenticated, loading, refreshSession } = useAuth();

  const [cartItems, setCartItems] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch {
      return [];
    }
  });

  const [cartLoading, setCartLoading] = useState(false);
  const [cartError, setCartError] = useState("");

  const authorizedRequest = useCallback(
    async (requestFunction) => {
      try {
        return await requestFunction(accessToken);
      } catch (error) {
        if (
          error.message.toLowerCase().includes("token") ||
          error.message.toLowerCase().includes("credentials")
        ) {
          const newToken = await refreshSession();
          return await requestFunction(newToken);
        }
        throw error;
      }
    },
    [accessToken, refreshSession]
  );

  const refreshCart = useCallback(async () => {
    if (!isAuthenticated || !accessToken) return;

    try {
      setCartLoading(true);
      setCartError("");

      const data = await authorizedRequest(getCart);
      setCartItems(mapServerCart(data));
    } catch (error) {
      setCartError(error.message);
    } finally {
      setCartLoading(false);
    }
  }, [accessToken, isAuthenticated, authorizedRequest]);

  useEffect(() => {
    if (loading) return;

    if (isAuthenticated && accessToken) {
      refreshCart();
    }
  }, [loading, isAuthenticated, accessToken, refreshCart]);

  useEffect(() => {
    if (!isAuthenticated) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cartItems));
    }
  }, [cartItems, isAuthenticated]);

  const addToCart = async (product, quantity = 1) => {
    if (isAuthenticated && accessToken) {
      await authorizedRequest((token) =>
        addCartItem(product.id, quantity, token)
      );

      await refreshCart();
      return;
    }

    setCartItems((previous) => {
      const existing = previous.find(
        (item) => Number(item.id) === Number(product.id)
      );

      if (existing) {
        return previous.map((item) =>
          Number(item.id) === Number(product.id)
            ? {
                ...item,
                quantity: Math.min(
                  item.quantity + quantity,
                  Number(item.stock ?? 10)
                ),
              }
            : item
        );
      }

      return [
        ...previous,
        {
          ...product,
          quantity: Math.min(quantity, Number(product.stock ?? 10)),
        },
      ];
    });
  };

  const increaseQuantity = async (productId) => {
    const item = cartItems.find(
      (item) => Number(item.id) === Number(productId)
    );

    if (!item) return;

    const newQuantity = item.quantity + 1;

    if (newQuantity > Number(item.stock ?? 10)) return;

    if (isAuthenticated && accessToken) {
      await authorizedRequest((token) =>
        updateCartItem(item.cartItemId, newQuantity, token)
      );

      await refreshCart();
      return;
    }

    setCartItems((previous) =>
      previous.map((item) =>
        Number(item.id) === Number(productId)
          ? { ...item, quantity: newQuantity }
          : item
      )
    );
  };

  const decreaseQuantity = async (productId) => {
    const item = cartItems.find(
      (item) => Number(item.id) === Number(productId)
    );

    if (!item) return;

    if (item.quantity <= 1) {
      await removeFromCart(productId);
      return;
    }

    if (isAuthenticated && accessToken) {
      await authorizedRequest((token) =>
        updateCartItem(item.cartItemId, item.quantity - 1, token)
      );

      await refreshCart();
      return;
    }

    setCartItems((previous) =>
      previous.map((item) =>
        Number(item.id) === Number(productId)
          ? { ...item, quantity: item.quantity - 1 }
          : item
      )
    );
  };

  const removeFromCart = async (productId) => {
    const item = cartItems.find(
      (item) => Number(item.id) === Number(productId)
    );

    if (!item) return;

    if (isAuthenticated && accessToken) {
      await authorizedRequest((token) =>
        removeCartItem(item.cartItemId, token)
      );

      await refreshCart();
      return;
    }

    setCartItems((previous) =>
      previous.filter(
        (item) => Number(item.id) !== Number(productId)
      )
    );
  };

  const clearCart = async () => {
    if (isAuthenticated && accessToken) {
      await authorizedRequest(clearServerCart);
      setCartItems([]);
      return;
    }

    setCartItems([]);
  };

  const cartCount = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const cartSubtotal = cartItems.reduce(
    (total, item) => total + Number(item.price) * item.quantity,
    0
  );

  const cartTotal = cartSubtotal;

  return (
    <CartContext.Provider
      value={{
        cart: cartItems,
        cartItems,
        cartCount,
        cartSubtotal,
        cartTotal,
        cartLoading,
        cartError,
        addToCart,
        increaseQuantity,
        decreaseQuantity,
        removeFromCart,
        clearCart,
        refreshCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart must be used inside CartProvider");
  }

  return context;
}
