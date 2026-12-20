
import { API_ROOT_URL } from "../utils/constants";

const API_BASE_URL = `${API_ROOT_URL}/api/accounts`;

export async function registerUser(userData) {
  const response = await fetch(`${API_BASE_URL}/register/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(userData),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      Object.values(data).flat().join(" ") || "Registration failed."
    );
  }

  return data;
}


export async function loginUser(username, password) {
  const response = await fetch(`${API_BASE_URL}/login/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || "Login failed.");
  }

  return data;
}

export async function getCurrentUser(token) {
  const response = await fetch(`${API_BASE_URL}/me/`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || "Unable to fetch user.");
  }

  return data;
}

export async function refreshAccessToken(refresh) {
  const response = await fetch(`${API_BASE_URL}/token/refresh/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refresh }),
  });

  const data = await response.json();

  if (!response.ok || !data.access) {
    throw new Error("Session expired. Please login again.");
  }

  return data;
}




export async function updateUserProfile(profileData, token) {
  const response = await fetch(`${API_BASE_URL}/me/`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(profileData),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const message = Object.entries(data)
      .map(([key, value]) => {
        const text = Array.isArray(value)
          ? value.join(" ")
          : typeof value === "string"
            ? value
            : JSON.stringify(value);

        return `${key}: ${text}`;
      })
      .join("\n");

    throw new Error(message || "Unable to update profile.");
  }

  return data;
}
