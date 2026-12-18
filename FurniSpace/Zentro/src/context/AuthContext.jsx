
import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";

import {
  loginUser,
  registerUser,
  getCurrentUser,
  refreshAccessToken,
} from "../services/authService";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);

  const [accessToken, setAccessToken] = useState(
    () => localStorage.getItem("zentro_access")
  );

  const [loading, setLoading] = useState(true);

  // Refresh the access token
  const refreshSession = useCallback(async () => {
    const refresh = localStorage.getItem("zentro_refresh");

    if (!refresh) {
      throw new Error("Please login again.");
    }

    const tokens = await refreshAccessToken(refresh);

    localStorage.setItem("zentro_access", tokens.access);

    // Save rotated refresh token if the backend returns one
    if (tokens.refresh) {
      localStorage.setItem("zentro_refresh", tokens.refresh);
    }

    setAccessToken(tokens.access);

    return tokens.access;
  }, []);

  // Restore session when application loads
  useEffect(() => {
    let active = true;

    async function restoreSession() {
      const savedToken = localStorage.getItem("zentro_access");

      if (!savedToken) {
        if (active) setLoading(false);
        return;
      }

      try {
        let userData;

        try {
          userData = await getCurrentUser(savedToken);
        } catch {
          // Access token may have expired.
          // Try refreshing it before logging out.
          const newToken = await refreshSession();
          userData = await getCurrentUser(newToken);
        }

        if (active) {
          setUser(userData);
        }
      } catch {
        if (active) {
          localStorage.removeItem("zentro_access");
          localStorage.removeItem("zentro_refresh");

          setAccessToken(null);
          setUser(null);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    restoreSession();

    return () => {
      active = false;
    };
  }, [refreshSession]);

  // Login
  const login = async (username, password) => {
    const tokens = await loginUser(username, password);

    localStorage.setItem("zentro_access", tokens.access);
    localStorage.setItem("zentro_refresh", tokens.refresh);

    setAccessToken(tokens.access);

    try {
      const userData = await getCurrentUser(tokens.access);
      setUser(userData);
      return userData;
    } catch (error) {
      localStorage.removeItem("zentro_access");
      localStorage.removeItem("zentro_refresh");

      setAccessToken(null);
      setUser(null);

      throw error;
    }
  };

  // Register
  const register = async (userData) => {
    return await registerUser(userData);
  };

  // Logout
  const logout = () => {
    localStorage.removeItem("zentro_access");
    localStorage.removeItem("zentro_refresh");

    setAccessToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        accessToken,
        loading,
        isAuthenticated: Boolean(user && accessToken),
        login,
        register,
        logout,
        refreshSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside AuthProvider"
    );
  }

  return context;
}


export default useAuth;