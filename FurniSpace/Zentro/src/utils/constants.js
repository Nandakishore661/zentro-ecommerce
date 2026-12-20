const rawApiUrl = (
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000"
).trim();

export const API_ROOT_URL = (
  /^https?:\/\//i.test(rawApiUrl) ? rawApiUrl : `https://${rawApiUrl}`
).replace(/\/+$/, "");
