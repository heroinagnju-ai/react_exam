const BASE = import.meta.env.VITE_API_URL || "http://localhost:3002";

const request = async (url, options) => {
  const response = await fetch(BASE + url, options);
  if (!response.ok) {
    throw new Error("API хүсэлт амжилтгүй боллоо");
  }
  if (response.status === 204) return null;
  const text = await response.text();
  return text ? JSON.parse(text) : null;
};

export const api = {
  get: (url) => request(url),

  post: (url, body) =>
    request(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),

  patch: (url, body) =>
    request(url, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),

  put: (url, body) =>
    request(url, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),

  delete: (url) => request(url, { method: "DELETE" }),
};
