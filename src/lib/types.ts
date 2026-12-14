export type OrderStatus =
  | "awaiting_payment"
  | "paid"
  | "processing"
  | "baking"
  | "ready"
  | "completed"
  | "cancelled";

export type PaymentStatus = "unpaid" | "pending_verification" | "paid" | "rejected";

export type PaymentMethod = "transfer" | "qris";

export type DeliveryMethod = "pickup" | "delivery";

export type CustomerProvider = "password" | "google";

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  member_code: string;
  points: number;
  total_spent: number;
  total_orders: number;
  provider: CustomerProvider;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  category_id: string | null;
  category: string;
  variant: string;
  price: number;
  price_unit: string;
  image_url: string;
  stock: number;
  is_available: boolean;
  is_best_seller: boolean;
  free_topping: boolean;
  created_at: string;
  updated_at: string;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string | null;
  product_name: string;
  unit_price: number;
  quantity: number;
  subtotal: number;
}

export interface Order {
  id: string;
  order_number: string;
  customer_id: string | null;
  customer_name: string;
  customer_phone: string;
  needed_date: string;
  needed_time: string;
  notes: string;
  subtotal: number;
  discount: number;
  delivery_fee: number;
  total: number;
  points_used: number;
  points_earned: number;
  points_awarded: boolean;
  points_refunded: boolean;
  delivery_method: DeliveryMethod;
  recipient_name: string;
  recipient_phone: string;
  delivery_address: string;
  delivery_notes: string;
  payment_method: PaymentMethod;
  payment_status: PaymentStatus;
  payment_proof_url: string;
  paid_at: string | null;
  stock_applied: boolean;
  status: OrderStatus;
  created_at: string;
  updated_at: string;
}

export interface OrderWithItems extends Order {
  items: OrderItem[];
  events?: OrderEvent[];
}

export interface OrderEvent {
  id: string;
  order_id: string;
  status: OrderStatus | "payment";
  note: string;
  created_at: string;
}

export interface Notification {
  id: string;
  customer_id: string;
  order_id: string | null;
  order_number: string;
  title: string;
  body: string;
  type: "order" | "payment" | "points" | "system";
  is_read: boolean;
  created_at: string;
}

export interface InventoryItem {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  low_stock_threshold: number;
  created_at: string;
  updated_at: string;
}

export interface StoreSettings {
  store_name: string;
  whatsapp: string;
  address: string;
  opening_hours: string;
  low_stock_threshold: number;
  delivery_fee: number;
  free_delivery_min: number;
  bank_name: string;
  bank_account_number: string;
  bank_account_name: string;
  qris_note: string;
  updated_at: string;
}

export interface AdminProfile {
  id: string;
  email: string;
  full_name: string;
}

export interface ProductInput {
  name: string;
  slug?: string;
  description: string;
  category_id: string | null;
  category: string;
  variant: string;
  price: number;
  price_unit: string;
  image_url: string;
  stock: number;
  is_available: boolean;
  is_best_seller: boolean;
  free_topping: boolean;
}

export const PRODUCT_CATEGORIES = ["Foncup", "Signature", "Minibite"] as const;

export interface CategoryInput {
  name: string;
  description: string;
  sort_order: number;
  is_active: boolean;
}

export interface InventoryInput {
  name: string;
  quantity: number;
  unit: string;
  low_stock_threshold: number;
}

export interface SettingsInput {
  store_name: string;
  whatsapp: string;
  address: string;
  opening_hours: string;
  low_stock_threshold: number;
  delivery_fee: number;
  free_delivery_min: number;
  bank_name: string;
  bank_account_number: string;
  bank_account_name: string;
  qris_note: string;
}

export interface RegisterCustomerInput {
  name: string;
  email: string;
  phone: string;
  password: string;
}

export interface UpdateCustomerInput {
  name: string;
  phone: string;
}

export interface CreateOrderPayload {
  customer_id: string;
  customer_name: string;
  customer_phone: string;
  needed_date: string;
  needed_time: string;
  notes: string;
  delivery_method: DeliveryMethod;
  recipient_name: string;
  recipient_phone: string;
  delivery_address: string;
  delivery_notes: string;
  payment_method: PaymentMethod;
  points_used: number;
  items: { product_id: string; quantity: number }[];
}

export interface CartLine {
  productId: string;
  quantity: number;
}

export type ActionResult<T = undefined> =
  | { ok: true; message?: string; data?: T }
  | { ok: false; message: string };
