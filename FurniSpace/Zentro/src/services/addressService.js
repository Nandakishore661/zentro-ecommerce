
import { API_ROOT_URL } from "../utils/constants";

const API_URL = `${API_ROOT_URL}/api/accounts/addresses/`;

async function addressRequest(endpoint = "", options = {}, token) {
  if (!token) {
    throw new Error("Please login to manage your addresses.");
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
  });

  if (response.status === 204) {
    return null;
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const message =
      typeof data === "object"
        ? Object.entries(data)
            .map(([key, value]) => {
              const text = Array.isArray(value)
                ? value.join(" ")
                : typeof value === "string"
                  ? value
                  : JSON.stringify(value);

              return `${key}: ${text}`;
            })
            .join("\n")
        : "Address request failed.";

    throw new Error(message || "Address request failed.");
  }

  return data;
}

// Get all addresses
export function getAddresses(token) {
  return addressRequest("", { method: "GET" }, token);
}

// Add new address
export function addAddress(addressData, token) {
  return addressRequest(
    "",
    {
      method: "POST",
      body: JSON.stringify(addressData),
    },
    token
  );
}

// Get single address
export function getAddressById(addressId, token) {
  return addressRequest(`${addressId}/`, { method: "GET" }, token);
}

// Update address
export function updateAddress(addressId, addressData, token) {
  return addressRequest(
    `${addressId}/`,
    {
      method: "PATCH",
      body: JSON.stringify(addressData),
    },
    token
  );
}

// Delete address
export function deleteAddress(addressId, token) {
  return addressRequest(
    `${addressId}/`,
    { method: "DELETE" },
    token
  );
}
