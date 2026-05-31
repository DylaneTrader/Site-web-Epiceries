/**
 * Typed API client for the Django backend.
 * Access tokens come from Supabase Auth and are passed as Bearer tokens.
 */
import axios from "axios";
import type { Cart, Category, Order, PaginatedResponse, Product } from "@/types";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api/v1",
  withCredentials: true,
});

/** Call this after Supabase returns a session to inject the JWT. */
export function setAuthToken(token: string | null) {
  if (token) {
    api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common["Authorization"];
  }
}

// ─── Products ────────────────────────────────────────────────────────────────
export const productsApi = {
  list: (params?: Record<string, string | number>) =>
    api.get<PaginatedResponse<Product>>("/products/", { params }),

  featured: () => api.get<Product[]>("/products/featured/"),

  bySlug: (slug: string) => api.get<Product>(`/products/${slug}/`),

  categories: () => api.get<Category[]>("/products/categories/"),
};

// ─── Cart ─────────────────────────────────────────────────────────────────────
export const cartApi = {
  get: () => api.get<Cart>("/cart/"),

  add: (payload: {
    product_id: string;
    name: string;
    price: string;
    image_url: string;
    quantity: number;
  }) => api.post<Cart>("/cart/add/", payload),

  update: (productId: string, quantity: number) =>
    api.patch<Cart>(`/cart/${productId}/`, { quantity }),

  remove: (productId: string) => api.delete<Cart>(`/cart/${productId}/remove/`),

  clear: () => api.delete<Cart>("/cart/clear/"),
};

// ─── Orders ──────────────────────────────────────────────────────────────────
export const ordersApi = {
  list: () => api.get<PaginatedResponse<Order>>("/orders/"),
  create: (data: unknown) => api.post<Order>("/orders/", data),
  byId: (id: string) => api.get<Order>(`/orders/${id}/`),
};
