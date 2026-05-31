// Shared TypeScript types across the frontend

export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string;
  image_url: string;
  order: number;
}

export interface Product {
  id: string;           // UUID
  name: string;
  slug: string;
  description?: string;
  price: string;        // Decimal as string from DRF
  unit: string;
  image_url: string;
  in_stock: boolean;
  is_featured: boolean;
  category_name?: string;
  category?: Category;
}

export interface CartItem {
  product_id: string;
  name: string;
  price: string;
  image_url: string;
  quantity: number;
}

export interface Cart {
  items: Record<string, CartItem>;
  total: string;
}

export interface DeliveryAddress {
  street: string;
  city: string;
  zip: string;
  country: string;
}

export interface OrderItem {
  product_id: string;
  product_name: string;
  unit_price: string;
  quantity: number;
  subtotal: string;
}

export interface Order {
  id: string;
  status: "pending" | "confirmed" | "shipped" | "delivered" | "cancelled";
  total: string;
  delivery_address: DeliveryAddress;
  notes: string;
  items: OrderItem[];
  created_at: string;
}

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}
