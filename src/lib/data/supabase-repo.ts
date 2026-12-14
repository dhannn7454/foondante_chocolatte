import { randomUUID } from "node:crypto";
import { createSupabaseServerClient } from "../supabase/server";
import type {
  Category,
  CategoryInput,
  CreateOrderPayload,
  Customer,
  InventoryInput,
  InventoryItem,
  Notification,
  OrderEvent,
  OrderItem,
  OrderStatus,
  OrderWithItems,
  Product,
  ProductInput,
  SettingsInput,
  StoreSettings,
  UpdateCustomerInput,
} from "../types";
import { normalizePhone, slugify } from "../utils";

type Row = Record<string, unknown>;

function num(value: unknown): number {
  return Number(value ?? 0);
}

function str(value: unknown, fallback = ""): string {
  return value === null || value === undefined ? fallback : String(value);
}

function bool(value: unknown): boolean {
  return Boolean(value);
}

function mapProduct(row: Row): Product {
  return {
    id: String(row.id),
    name: str(row.name),
    slug: str(row.slug),
    description: str(row.description),
    category_id: row.category_id ? String(row.category_id) : null,
    category: str(row.category, "Signature"),
    variant: str(row.variant),
    price: num(row.price),
    price_unit: str(row.price_unit, "box"),
    image_url: str(row.image_url),
    stock: num(row.stock),
    is_available: bool(row.is_available),
    is_best_seller: bool(row.is_best_seller),
    free_topping: bool(row.free_topping),
    created_at: String(row.created_at),
    updated_at: String(row.updated_at),
  };
}

function mapCategory(row: Row): Category {
  return {
    id: String(row.id),
    name: str(row.name),
    slug: str(row.slug),
    description: str(row.description),
    sort_order: num(row.sort_order),
    is_active: bool(row.is_active),
    created_at: String(row.created_at),
    updated_at: String(row.updated_at),
  };
}

function mapCustomer(row: Row): Customer {
  return {
    id: String(row.id),
    name: str(row.name, "Member Fondante"),
    email: str(row.email),
    phone: str(row.phone),
    member_code: str(row.member_code),
    points: num(row.points),
    total_spent: num(row.total_spent),
    total_orders: num(row.total_orders),
    provider: str(row.provider, "password") as Customer["provider"],
    created_at: String(row.created_at),
    updated_at: String(row.updated_at),
  };
}

function mapOrderItem(row: Row): OrderItem {
  return {
    id: String(row.id),
    order_id: String(row.order_id),
    product_id: row.product_id ? String(row.product_id) : null,
    product_name: str(row.product_name),
    unit_price: num(row.unit_price),
    quantity: num(row.quantity),
    subtotal: num(row.subtotal),
  };
}

function mapEvent(row: Row): OrderEvent {
  return {
    id: String(row.id),
    order_id: String(row.order_id),
    status: str(row.status) as OrderEvent["status"],
    note: str(row.note),
    created_at: String(row.created_at),
  };
}

function mapOrder(row: Row, items: Row[], events: Row[] = []): OrderWithItems {
  return {
    id: String(row.id),
    order_number: str(row.order_number),
    customer_id: row.customer_id ? String(row.customer_id) : null,
    customer_name: str(row.customer_name),
    customer_phone: str(row.customer_phone),
    needed_date: str(row.needed_date),
    needed_time: str(row.needed_time),
    notes: str(row.notes),
    subtotal: num(row.subtotal),
    discount: num(row.discount),
    delivery_fee: num(row.delivery_fee),
    total: num(row.total),
    points_used: num(row.points_used),
    points_earned: num(row.points_earned),
    points_awarded: bool(row.points_awarded),
    points_refunded: bool(row.points_refunded),
    delivery_method: str(row.delivery_method, "pickup") as OrderWithItems["delivery_method"],
    recipient_name: str(row.recipient_name),
    recipient_phone: str(row.recipient_phone),
    delivery_address: str(row.delivery_address),
    delivery_notes: str(row.delivery_notes),
    payment_method: str(row.payment_method, "transfer") as OrderWithItems["payment_method"],
    payment_status: str(row.payment_status, "unpaid") as OrderWithItems["payment_status"],
    payment_proof_url: str(row.payment_proof_url),
    paid_at: row.paid_at ? String(row.paid_at) : null,
    stock_applied: bool(row.stock_applied),
    status: str(row.status) as OrderStatus,
    created_at: String(row.created_at),
    updated_at: String(row.updated_at),
    items: items.map(mapOrderItem),
    events: events.map(mapEvent).sort((a, b) => a.created_at.localeCompare(b.created_at)),
  };
}

function mapNotification(row: Row): Notification {
  return {
    id: String(row.id),
    customer_id: String(row.customer_id),
    order_id: row.order_id ? String(row.order_id) : null,
    order_number: str(row.order_number),
    title: str(row.title),
    body: str(row.body),
    type: str(row.type, "system") as Notification["type"],
    is_read: bool(row.is_read),
    created_at: String(row.created_at),
  };
}

function mapInventory(row: Row): InventoryItem {
  return {
    id: String(row.id),
    name: str(row.name),
    quantity: num(row.quantity),
    unit: str(row.unit),
    low_stock_threshold: num(row.low_stock_threshold),
    created_at: String(row.created_at),
    updated_at: String(row.updated_at),
  };
}

function mapSettings(row: Row | null): StoreSettings {
  return {
    store_name: str(row?.store_name, "FONDANTÉ CHOCOLATE"),
    whatsapp: str(row?.whatsapp, "6281234567890"),
    address: str(row?.address),
    opening_hours: str(row?.opening_hours),
    low_stock_threshold: num(row?.low_stock_threshold ?? 500),
    delivery_fee: num(row?.delivery_fee),
    free_delivery_min: num(row?.free_delivery_min),
    bank_name: str(row?.bank_name, "BCA"),
    bank_account_number: str(row?.bank_account_number),
    bank_account_name: str(row?.bank_account_name),
    qris_note: str(row?.qris_note),
    updated_at: str(row?.updated_at, new Date().toISOString()),
  };
}

function fail(message: string): never {
  throw new Error(message);
}

async function client() {
  return createSupabaseServerClient();
}

export const supabaseRepository = {
  mode: "supabase" as const,

  // ── Products ──────────────────────────────────────────────────────────────
  async getProducts(includeUnavailable = false): Promise<Product[]> {
    const supabase = await client();
    let query = supabase.from("products").select("*").order("created_at", { ascending: true });
    if (!includeUnavailable) {
      query = query.eq("is_available", true).gt("stock", 0);
    }
    const { data, error } = await query;
    if (error) fail(error.message);
    return (data ?? []).map((row) => mapProduct(row as Row));
  },

  async getProductBySlug(slug: string): Promise<Product | null> {
    const supabase = await client();
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .eq("slug", slug)
      .maybeSingle();
    if (error) fail(error.message);
    return data ? mapProduct(data as Row) : null;
  },

  async getProductById(id: string): Promise<Product | null> {
    const supabase = await client();
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (error) fail(error.message);
    return data ? mapProduct(data as Row) : null;
  },

  async createProduct(input: ProductInput): Promise<Product> {
    const supabase = await client();
    const { data, error } = await supabase
      .from("products")
      .insert({
        name: input.name,
        slug: input.slug || slugify(input.name),
        description: input.description,
        category_id: input.category_id,
        category: input.category,
        variant: input.variant,
        price: input.price,
        price_unit: input.price_unit,
        image_url: input.image_url,
        stock: input.stock,
        is_available: input.is_available,
        is_best_seller: input.is_best_seller,
        free_topping: input.free_topping,
      })
      .select("*")
      .single();
    if (error) {
      if (error.code === "23505") fail("Slug produk sudah digunakan. Ubah nama produk.");
      fail(error.message);
    }
    return mapProduct(data as Row);
  },

  async updateProduct(id: string, input: ProductInput): Promise<Product> {
    const supabase = await client();
    const { data, error } = await supabase
      .from("products")
      .update({
        name: input.name,
        slug: input.slug || slugify(input.name),
        description: input.description,
        category_id: input.category_id,
        category: input.category,
        variant: input.variant,
        price: input.price,
        price_unit: input.price_unit,
        image_url: input.image_url,
        stock: input.stock,
        is_available: input.is_available,
        is_best_seller: input.is_best_seller,
        free_topping: input.free_topping,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select("*")
      .single();
    if (error) {
      if (error.code === "23505") fail("Slug produk sudah digunakan. Ubah nama produk.");
      fail(error.message);
    }
    return mapProduct(data as Row);
  },

  async setProductAvailability(id: string, available: boolean): Promise<void> {
    const supabase = await client();
    const { error } = await supabase
      .from("products")
      .update({ is_available: available, updated_at: new Date().toISOString() })
      .eq("id", id);
    if (error) fail(error.message);
  },

  async setProductStock(id: string, stock: number): Promise<Product> {
    const supabase = await client();
    const { data, error } = await supabase
      .from("products")
      .update({ stock: Math.max(0, Math.floor(stock)), updated_at: new Date().toISOString() })
      .eq("id", id)
      .select("*")
      .single();
    if (error) fail(error.message);
    return mapProduct(data as Row);
  },

  async adjustProductStock(id: string, delta: number): Promise<Product> {
    const supabase = await client();
    const { data, error } = await supabase.rpc("adjust_product_stock", {
      p_product_id: id,
      p_delta: Math.floor(delta),
    });
    if (error) fail(error.message);
    const row = (Array.isArray(data) ? data[0] : data) as Row | null;
    if (!row) fail("Produk tidak ditemukan.");
    return mapProduct(row);
  },

  async deleteProduct(id: string): Promise<void> {
    const supabase = await client();
    const { error } = await supabase.from("products").delete().eq("id", id);
    if (error) fail(error.message);
  },

  // ── Categories ────────────────────────────────────────────────────────────
  async getCategories(): Promise<Category[]> {
    const supabase = await client();
    const { data, error } = await supabase
      .from("categories")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("name", { ascending: true });
    if (error) fail(error.message);
    return (data ?? []).map((row) => mapCategory(row as Row));
  },

  async createCategory(input: CategoryInput): Promise<Category> {
    const supabase = await client();
    const { data, error } = await supabase
      .from("categories")
      .insert({
        name: input.name,
        slug: slugify(input.name) || `kategori-${randomUUID().slice(0, 6)}`,
        description: input.description,
        sort_order: input.sort_order,
        is_active: input.is_active,
      })
      .select("*")
      .single();
    if (error) {
      if (error.code === "23505") fail("Kategori dengan nama tersebut sudah ada.");
      fail(error.message);
    }
    return mapCategory(data as Row);
  },

  async updateCategory(id: string, input: CategoryInput): Promise<Category> {
    const supabase = await client();
    const { data, error } = await supabase
      .from("categories")
      .update({
        name: input.name,
        slug: slugify(input.name) || `kategori-${id.slice(0, 6)}`,
        description: input.description,
        sort_order: input.sort_order,
        is_active: input.is_active,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select("*")
      .single();
    if (error) {
      if (error.code === "23505") fail("Kategori dengan nama tersebut sudah ada.");
      fail(error.message);
    }
    const updated = mapCategory(data as Row);
    await supabase
      .from("products")
      .update({ category: updated.name })
      .eq("category_id", id);
    return updated;
  },

  async deleteCategory(id: string): Promise<void> {
    const supabase = await client();
    const { error } = await supabase.from("categories").delete().eq("id", id);
    if (error) fail(error.message);
  },

  // ── Customers ─────────────────────────────────────────────────────────────
  async getCustomerById(id: string): Promise<Customer | null> {
    const supabase = await client();
    const { data, error } = await supabase
      .from("customers")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (error) fail(error.message);
    return data ? mapCustomer(data as Row) : null;
  },

  async getCustomerByEmail(email: string): Promise<Customer | null> {
    const supabase = await client();
    const { data, error } = await supabase
      .from("customers")
      .select("*")
      .eq("email", email.trim().toLowerCase())
      .maybeSingle();
    if (error) fail(error.message);
    return data ? mapCustomer(data as Row) : null;
  },

  async getCustomers(): Promise<Customer[]> {
    const supabase = await client();
    const { data, error } = await supabase
      .from("customers")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) fail(error.message);
    return (data ?? []).map((row) => mapCustomer(row as Row));
  },

  async updateCustomerProfile(id: string, input: UpdateCustomerInput): Promise<Customer> {
    const supabase = await client();
    const { data, error } = await supabase
      .from("customers")
      .update({
        name: input.name,
        phone: normalizePhone(input.phone),
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select("*")
      .single();
    if (error) fail(error.message);
    return mapCustomer(data as Row);
  },

  // ── Notifications ─────────────────────────────────────────────────────────
  async getNotifications(customerId: string): Promise<Notification[]> {
    const supabase = await client();
    const { data, error } = await supabase
      .from("notifications")
      .select("*")
      .eq("customer_id", customerId)
      .order("created_at", { ascending: false });
    if (error) fail(error.message);
    return (data ?? []).map((row) => mapNotification(row as Row));
  },

  async getUnreadNotificationCount(customerId: string): Promise<number> {
    const supabase = await client();
    const { count, error } = await supabase
      .from("notifications")
      .select("id", { count: "exact", head: true })
      .eq("customer_id", customerId)
      .eq("is_read", false);
    if (error) fail(error.message);
    return count ?? 0;
  },

  async markNotificationsRead(customerId: string): Promise<void> {
    const supabase = await client();
    const { error } = await supabase
      .from("notifications")
      .update({ is_read: true })
      .eq("customer_id", customerId)
      .eq("is_read", false);
    if (error) fail(error.message);
  },

  async markNotificationRead(customerId: string, notificationId: string): Promise<void> {
    const supabase = await client();
    const { error } = await supabase
      .from("notifications")
      .update({ is_read: true })
      .eq("customer_id", customerId)
      .eq("id", notificationId);
    if (error) fail(error.message);
  },

  // ── Orders ────────────────────────────────────────────────────────────────
  async createOrder(
    payload: CreateOrderPayload,
  ): Promise<{ id: string; orderNumber: string }> {
    const supabase = await client();
    const { data, error } = await supabase.rpc("create_order", {
      p_needed_date: payload.needed_date,
      p_needed_time: payload.needed_time,
      p_notes: payload.notes,
      p_delivery_method: payload.delivery_method,
      p_recipient_name: payload.recipient_name,
      p_recipient_phone: normalizePhone(payload.recipient_phone),
      p_delivery_address: payload.delivery_address,
      p_delivery_notes: payload.delivery_notes,
      p_payment_method: payload.payment_method,
      p_points_used: payload.points_used,
      p_items: payload.items.map((item) => ({
        product_id: item.product_id,
        quantity: item.quantity,
      })),
    });
    if (error) fail(error.message);
    const result = (Array.isArray(data) ? data[0] : data) as Row | null;
    if (!result?.order_number || !result?.id) {
      fail("Pesanan gagal dibuat. Silakan coba lagi.");
    }
    return { id: String(result.id), orderNumber: String(result.order_number) };
  },

  async submitPaymentProof(orderId: string, proofUrl: string): Promise<void> {
    const supabase = await client();
    const { error } = await supabase.rpc("submit_payment_proof", {
      p_order_id: orderId,
      p_proof_url: proofUrl,
    });
    if (error) fail(error.message);
  },

  async verifyPayment(orderId: string, approve: boolean): Promise<void> {
    const supabase = await client();
    const { error } = await supabase.rpc("verify_order_payment", {
      p_order_id: orderId,
      p_approve: approve,
    });
    if (error) fail(error.message);
  },

  async getOrderForCustomer(
    orderNumber: string,
    phone: string,
  ): Promise<OrderWithItems | null> {
    const supabase = await client();
    const { data, error } = await supabase.rpc("get_order_by_number", {
      p_order_number: orderNumber.trim().toUpperCase(),
      p_phone: normalizePhone(phone),
    });
    if (error) fail(error.message);
    const row = (Array.isArray(data) ? data[0] : data) as Row | null;
    if (!row) return null;
    return mapOrder(row, (row.items as Row[]) ?? [], (row.events as Row[]) ?? []);
  },

  async getOrderForCustomerAccount(
    orderNumber: string,
    customerId: string,
  ): Promise<OrderWithItems | null> {
    const supabase = await client();
    const { data, error } = await supabase
      .from("orders")
      .select("*, order_items(*), order_events(*)")
      .eq("order_number", orderNumber.trim().toUpperCase())
      .eq("customer_id", customerId)
      .maybeSingle();
    if (error) fail(error.message);
    if (!data) return null;
    const record = data as Row;
    return mapOrder(record, (record.order_items as Row[]) ?? [], (record.order_events as Row[]) ?? []);
  },

  async getOrdersByCustomer(customerId: string): Promise<OrderWithItems[]> {
    const supabase = await client();
    const { data, error } = await supabase
      .from("orders")
      .select("*, order_items(*), order_events(*)")
      .eq("customer_id", customerId)
      .order("created_at", { ascending: false });
    if (error) fail(error.message);
    return (data ?? []).map((row) => {
      const record = row as Row;
      return mapOrder(record, (record.order_items as Row[]) ?? [], (record.order_events as Row[]) ?? []);
    });
  },

  async getOrders(): Promise<OrderWithItems[]> {
    const supabase = await client();
    const { data, error } = await supabase
      .from("orders")
      .select("*, order_items(*), order_events(*)")
      .order("created_at", { ascending: false });
    if (error) fail(error.message);
    return (data ?? []).map((row) => {
      const record = row as Row;
      return mapOrder(record, (record.order_items as Row[]) ?? [], (record.order_events as Row[]) ?? []);
    });
  },

  async getOrderById(id: string): Promise<OrderWithItems | null> {
    const supabase = await client();
    const { data, error } = await supabase
      .from("orders")
      .select("*, order_items(*), order_events(*)")
      .eq("id", id)
      .maybeSingle();
    if (error) fail(error.message);
    if (!data) return null;
    const record = data as Row;
    return mapOrder(record, (record.order_items as Row[]) ?? [], (record.order_events as Row[]) ?? []);
  },

  async updateOrderStatus(id: string, status: OrderStatus): Promise<void> {
    const supabase = await client();
    const { data: order, error: readError } = await supabase
      .from("orders")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (readError) fail(readError.message);
    if (!order) fail("Pesanan tidak ditemukan.");
    const record = order as Row;
    if (
      ["paid", "processing", "baking", "ready", "completed"].includes(status) &&
      str(record.payment_status, "unpaid") !== "paid"
    ) {
      fail("Verifikasi pembayaran terlebih dahulu sebelum memproses pesanan.");
    }
    const { error } = await supabase
      .from("orders")
      .update({ status, updated_at: new Date().toISOString() })
      .eq("id", id);
    if (error) fail(error.message);

    await supabase.from("order_events").insert({
      order_id: id,
      status,
      note: `Status pesanan diperbarui menjadi ${status}.`,
    });

    if (record.customer_id) {
      const messages: Partial<Record<OrderStatus, { title: string; body: string }>> = {
        processing: { title: "Pesanan diproses", body: `Pesanan ${record.order_number} mulai diproses.` },
        baking: { title: "Pesanan sedang dibuat", body: `Pesanan ${record.order_number} sedang dibuat fresh.` },
        ready: { title: "Pesanan siap!", body: `Pesanan ${record.order_number} siap diambil / dikirim.` },
        completed: { title: "Pesanan selesai", body: `Pesanan ${record.order_number} telah selesai.` },
      };
      const message = messages[status];
      if (message) {
        await supabase.from("notifications").insert({
          customer_id: String(record.customer_id),
          order_id: id,
          order_number: String(record.order_number),
          title: message.title,
          body: message.body,
          type: status === "ready" || status === "completed" ? "order" : "system",
        });
      }
    }
  },

  async deleteOrder(id: string): Promise<void> {
    const supabase = await client();
    const { error } = await supabase.from("orders").delete().eq("id", id);
    if (error) fail(error.message);
  },

  // ── Inventory ─────────────────────────────────────────────────────────────
  async getInventory(): Promise<InventoryItem[]> {
    const supabase = await client();
    const { data, error } = await supabase
      .from("inventory")
      .select("*")
      .order("name", { ascending: true });
    if (error) fail(error.message);
    return (data ?? []).map((row) => mapInventory(row as Row));
  },

  async createInventory(input: InventoryInput): Promise<InventoryItem> {
    const supabase = await client();
    const { data, error } = await supabase
      .from("inventory")
      .insert(input)
      .select("*")
      .single();
    if (error) {
      if (error.code === "23505") fail("Bahan baku dengan nama tersebut sudah ada.");
      fail(error.message);
    }
    return mapInventory(data as Row);
  },

  async updateInventory(id: string, input: InventoryInput): Promise<InventoryItem> {
    const supabase = await client();
    const { data, error } = await supabase
      .from("inventory")
      .update({ ...input, updated_at: new Date().toISOString() })
      .eq("id", id)
      .select("*")
      .single();
    if (error) {
      if (error.code === "23505") fail("Bahan baku dengan nama tersebut sudah ada.");
      fail(error.message);
    }
    return mapInventory(data as Row);
  },

  async deleteInventory(id: string): Promise<void> {
    const supabase = await client();
    const { error } = await supabase.from("inventory").delete().eq("id", id);
    if (error) fail(error.message);
  },

  // ── Settings ──────────────────────────────────────────────────────────────
  async getSettings(): Promise<StoreSettings> {
    const supabase = await client();
    const { data, error } = await supabase
      .from("settings")
      .select("*")
      .eq("id", 1)
      .maybeSingle();
    if (error) fail(error.message);
    return mapSettings(data as Row | null);
  },

  async updateSettings(input: SettingsInput): Promise<StoreSettings> {
    const supabase = await client();
    const { data, error } = await supabase
      .from("settings")
      .upsert({ id: 1, ...input, updated_at: new Date().toISOString() })
      .select("*")
      .single();
    if (error) fail(error.message);
    return mapSettings(data as Row);
  },
};

export type SupabaseRepository = typeof supabaseRepository;
