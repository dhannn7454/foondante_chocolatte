import { promises as fs } from "node:fs";
import os from "node:os";
import path from "node:path";
import { randomUUID, scryptSync, timingSafeEqual } from "node:crypto";
import type {
  Category,
  CategoryInput,
  CreateOrderPayload,
  Customer,
  InventoryInput,
  InventoryItem,
  Notification,
  Order,
  OrderEvent,
  OrderItem,
  OrderStatus,
  OrderWithItems,
  PaymentStatus,
  Product,
  ProductInput,
  SettingsInput,
  StoreSettings,
  UpdateCustomerInput,
} from "../types";

import {
  effectiveAvailable,
  maxRedeemablePoints,
  normalizePhone,
  orderNumberDemo,
  pointsEarned,
  pointsToDiscount,
  slugify,
  todayISO,
} from "../utils";

interface DemoCustomer extends Customer {
  salt: string;
  password_hash: string;
  google_id: string | null;
}

interface DemoAdmin {
  email: string;
  full_name: string;
  salt: string;
  password_hash: string;
}

interface DemoDb {
  products: Product[];
  categories: Category[];
  customers: DemoCustomer[];
  orders: OrderWithItems[];
  events: OrderEvent[];
  notifications: Notification[];
  inventory: InventoryItem[];
  settings: StoreSettings;
  admin: DemoAdmin;
}

const PRIMARY_DB_DIR = path.join(process.cwd(), ".data");
// Hosting serverless (Vercel/Lambda) hanya mengizinkan penulisan di os.tmpdir().
// Fallback ini menjaga Mode Demo tetap tampil saat filesystem project read-only.
const FALLBACK_DB_DIR = path.join(os.tmpdir(), "fondante-demo-data");

let DB_DIR = PRIMARY_DB_DIR;
let DB_PATH = path.join(DB_DIR, "db.json");

function isReadOnlyFsError(error: unknown): boolean {
  const code = (error as NodeJS.ErrnoException | undefined)?.code;
  return code === "EROFS" || code === "EACCES" || code === "EPERM" || code === "ENOENT";
}

let queue: Promise<unknown> = Promise.resolve();

function isoDaysAgo(days: number, hours = 0): string {
  return new Date(Date.now() - days * 86_400_000 - hours * 3_600_000).toISOString();
}

function dateAfter(days: number): string {
  const base = new Date(`${todayISO()}T00:00:00Z`);
  base.setUTCDate(base.getUTCDate() + days);
  return base.toISOString().slice(0, 10);
}

function seedOrderNumber(suffix: string): string {
  return `FND-${todayISO().slice(2).replace(/-/g, "")}-${suffix}`;
}

function hashPassword(password: string, salt: string): string {
  return scryptSync(password, salt, 64).toString("hex");
}

function memberCode(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 6; i += 1) {
    code += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return `FNDM-${code}`;
}

function buildCategory(id: string, name: string, sort: number, description: string): Category {
  const now = new Date().toISOString();
  return {
    id,
    name,
    slug: slugify(name) || `kategori-${sort}`,
    description,
    sort_order: sort,
    is_active: true,
    created_at: now,
    updated_at: now,
  };
}

// ID tetap (deterministik) agar Mode Demo di Vercel konsisten antar instance
// serverless. Tanpa ini, setiap instance men-seed ID acak berbeda sehingga
// keranjang kehilangan produk dan sesi customer bisa tidak ditemukan.
const SEED = {
  catFoncup: "10000000-0000-4000-8000-000000000001",
  catSignature: "10000000-0000-4000-8000-000000000002",
  catMinibite: "10000000-0000-4000-8000-000000000003",
  foncup: "20000000-0000-4000-8000-000000000001",
  signature: "20000000-0000-4000-8000-000000000002",
  minibite: "20000000-0000-4000-8000-000000000003",
  customer: "30000000-0000-4000-8000-000000000001",
} as const;

function buildSeed(): DemoDb {
  const now = new Date().toISOString();
  const salt = randomUUID().replace(/-/g, "");
  const password = process.env.DEMO_ADMIN_PASSWORD?.trim() || "fondante123";

  const categories: Category[] = [
    buildCategory(SEED.catFoncup, "Foncup", 1, "Dessert cokelat dalam cup."),
    buildCategory(SEED.catSignature, "Signature", 2, "Signature dessert dengan free topping."),
    buildCategory(SEED.catMinibite, "Minibite", 3, "Camilan cokelat mini."),
  ];
  const catFoncup = categories[0];
  const catSignature = categories[1];
  const catMinibite = categories[2];

  const foncup: Product = {
    id: SEED.foncup,
    name: "FONCUP",
    slug: "foncup",
    description:
      "Dessert cokelat dalam cup dengan tekstur lembut dan rasa cokelat yang nikmat.",
    category_id: catFoncup.id,
    category: "Foncup",
    variant: "500 ml",
    price: 20000,
    price_unit: "cup",
    image_url: "/images/foncup.jpg",
    stock: 40,
    is_available: true,
    is_best_seller: false,
    free_topping: false,
    created_at: isoDaysAgo(30),
    updated_at: now,
  };
  const signature: Product = {
    id: SEED.signature,
    name: "SIGNATURE",
    slug: "signature",
    description:
      "Produk signature Fondanté Chocolate dengan tampilan premium dan topping pilihan pelanggan.",
    category_id: catSignature.id,
    category: "Signature",
    variant: "Free Topping",
    price: 70000,
    price_unit: "box",
    image_url: "/images/signature.jpg",
    stock: 25,
    is_available: true,
    is_best_seller: false,
    free_topping: true,
    created_at: isoDaysAgo(29),
    updated_at: now,
  };
  const minibite: Product = {
    id: SEED.minibite,
    name: "MINIBITE",
    slug: "minibite",
    description:
      "Camilan cokelat mini dengan ukuran praktis dan cocok untuk teman santai.",
    category_id: catMinibite.id,
    category: "Minibite",
    variant: "Mini bite",
    price: 5000,
    price_unit: "pcs",
    image_url: "/images/minibite.jpg",
    stock: 120,
    is_available: true,
    is_best_seller: true,
    free_topping: false,
    created_at: isoDaysAgo(28),
    updated_at: now,
  };

  const customerSalt = randomUUID().replace(/-/g, "");
  const nadia: DemoCustomer = {
    id: SEED.customer,
    name: "Nadia Putri",
    email: "nadia@example.com",
    phone: "6281234567891",
    member_code: "FNDM-7K2M9Q",
    points: 17,
    total_spent: 170000,
    total_orders: 3,
    provider: "password",
    salt: customerSalt,
    password_hash: hashPassword("customer123", customerSalt),
    google_id: null,
    created_at: isoDaysAgo(21, 4),
    updated_at: isoDaysAgo(2),
  };

  const makeOrder = (
    orderNumber: string,
    daysAgo: number,
    status: OrderStatus,
    paymentStatus: PaymentStatus,
    lines: { product: Product; quantity: number }[],
    needed: number,
    time: string,
    extra: Partial<OrderWithItems> = {},
  ): { order: OrderWithItems; events: OrderEvent[] } => {
    const orderId = randomUUID();
    const items: OrderItem[] = lines.map((line) => ({
      id: randomUUID(),
      order_id: orderId,
      product_id: line.product.id,
      product_name: line.product.name,
      unit_price: line.product.price,
      quantity: line.quantity,
      subtotal: line.product.price * line.quantity,
    }));
    const subtotal = items.reduce((sum, item) => sum + item.subtotal, 0);
    const deliveryFee = extra.delivery_fee ?? 0;
    const discount = extra.discount ?? 0;
    const total = subtotal + deliveryFee - discount;
    const createdAt = isoDaysAgo(daysAgo, 3);
    const order: OrderWithItems = {
      id: orderId,
      order_number: orderNumber,
      customer_id: nadia.id,
      customer_name: nadia.name,
      customer_phone: nadia.phone,
      needed_date: dateAfter(needed),
      needed_time: time,
      notes: "",
      subtotal,
      discount,
      delivery_fee: deliveryFee,
      total,
      points_used: extra.points_used ?? 0,
      points_earned: pointsEarned(total),
      points_awarded: paymentStatus === "paid",
      points_refunded: false,
      delivery_method: extra.delivery_method ?? "pickup",
      recipient_name: extra.delivery_method === "delivery" ? nadia.name : "",
      recipient_phone: extra.delivery_method === "delivery" ? nadia.phone : "",
      delivery_address: extra.delivery_address ?? "",
      delivery_notes: "",
      payment_method: extra.payment_method ?? "transfer",
      payment_status: paymentStatus,
      payment_proof_url: "",
      paid_at: paymentStatus === "paid" ? createdAt : null,
      stock_applied: paymentStatus === "paid",
      status,
      created_at: createdAt,
      updated_at: createdAt,
      items,
    };
    const events: OrderEvent[] = [
      {
        id: randomUUID(),
        order_id: orderId,
        status: "awaiting_payment",
        note: "Pesanan dibuat dan menunggu pembayaran.",
        created_at: createdAt,
      },
    ];
    if (paymentStatus === "paid") {
      events.push({
        id: randomUUID(),
        order_id: orderId,
        status: "paid",
        note: "Pembayaran berhasil diverifikasi.",
        created_at: createdAt,
      });
    }
    if (["processing", "baking", "ready", "completed"].includes(status)) {
      events.push({
        id: randomUUID(),
        order_id: orderId,
        status: "processing",
        note: "Pesanan mulai diproses dapur.",
        created_at: createdAt,
      });
    }
    if (["baking", "ready", "completed"].includes(status)) {
      events.push({
        id: randomUUID(),
        order_id: orderId,
        status: "baking",
        note: "Pesanan sedang dibuat fresh.",
        created_at: createdAt,
      });
    }
    if (["ready", "completed"].includes(status)) {
      events.push({
        id: randomUUID(),
        order_id: orderId,
        status: "ready",
        note: "Pesanan siap diambil / dikirim.",
        created_at: createdAt,
      });
    }
    if (status === "completed") {
      events.push({
        id: randomUUID(),
        order_id: orderId,
        status: "completed",
        note: "Pesanan selesai. Terima kasih!",
        created_at: createdAt,
      });
    }
    return { order, events };
  };

  const built = [
    makeOrder(
      seedOrderNumber("K7M2"),
      0,
      "awaiting_payment",
      "unpaid",
      [
        { product: foncup, quantity: 1 },
        { product: minibite, quantity: 6 },
      ],
      2,
      "10:00",
      { delivery_method: "delivery", delivery_fee: 10000, delivery_address: "Jl. Kaliurang KM 6 No. 12, Sleman" },
    ),
    makeOrder(seedOrderNumber("Q4WP"), 1, "paid", "paid", [{ product: signature, quantity: 1 }], 1, "14:30"),
    makeOrder(seedOrderNumber("ZR8T"), 2, "baking", "paid", [{ product: foncup, quantity: 2 }], 0, "16:00"),
    makeOrder(seedOrderNumber("HN3C"), 4, "completed", "paid", [{ product: minibite, quantity: 12 }], -1, "11:00"),
  ];

  const orders = built.map((entry) => entry.order);
  const events = built.flatMap((entry) => entry.events);

  const notifications: Notification[] = [
    {
      id: randomUUID(),
      customer_id: nadia.id,
      order_id: orders[1].id,
      order_number: orders[1].order_number,
      title: "Pembayaran berhasil",
      body: `Pembayaran pesanan ${orders[1].order_number} sudah kami verifikasi.`,
      type: "payment",
      is_read: false,
      created_at: isoDaysAgo(1, 2),
    },
    {
      id: randomUUID(),
      customer_id: nadia.id,
      order_id: orders[2].id,
      order_number: orders[2].order_number,
      title: "Pesanan sedang dibuat",
      body: `Pesanan ${orders[2].order_number} sedang dibuat fresh oleh dapur kami.`,
      type: "order",
      is_read: false,
      created_at: isoDaysAgo(1),
    },
  ];

  return {
    categories,
    products: [foncup, signature, minibite],
    customers: [nadia],
    orders,
    events,
    notifications,
    inventory: [
      {
        id: randomUUID(),
        name: "Dark Chocolate Couverture",
        quantity: 2500,
        unit: "gram",
        low_stock_threshold: 1000,
        created_at: isoDaysAgo(30),
        updated_at: now,
      },
      {
        id: randomUUID(),
        name: "Unsalted Butter",
        quantity: 1800,
        unit: "gram",
        low_stock_threshold: 800,
        created_at: isoDaysAgo(30),
        updated_at: now,
      },
      {
        id: randomUUID(),
        name: "Almond Slice",
        quantity: 350,
        unit: "gram",
        low_stock_threshold: 500,
        created_at: isoDaysAgo(30),
        updated_at: now,
      },
      {
        id: randomUUID(),
        name: "Chocolate Chip",
        quantity: 900,
        unit: "gram",
        low_stock_threshold: 500,
        created_at: isoDaysAgo(30),
        updated_at: now,
      },
      {
        id: randomUUID(),
        name: "Telur Ayam",
        quantity: 24,
        unit: "butir",
        low_stock_threshold: 12,
        created_at: isoDaysAgo(30),
        updated_at: now,
      },
      {
        id: randomUUID(),
        name: "Gula Kastor",
        quantity: 4000,
        unit: "gram",
        low_stock_threshold: 1000,
        created_at: isoDaysAgo(30),
        updated_at: now,
      },
    ],
    settings: {
      store_name: "FONDANTÉ CHOCOLATE",
      whatsapp: "6281234567890",
      address: "Jl. Kaliurang KM 5, Sleman, Yogyakarta",
      opening_hours: "Senin – Sabtu, 08.00 – 20.00 WIB",
      low_stock_threshold: 500,
      delivery_fee: 10000,
      free_delivery_min: 250000,
      bank_name: "BCA",
      bank_account_number: "1234567890",
      bank_account_name: "Fondante Chocolate by Gungraka",
      qris_note: "Scan QRIS pada halaman pembayaran atau hubungi admin untuk kode QR terbaru.",
      updated_at: now,
    },
    admin: {
      email: (process.env.DEMO_ADMIN_EMAIL?.trim() || "admin@fondante.id").toLowerCase(),
      full_name: "Gungraka Admin",
      salt,
      password_hash: hashPassword(password, salt),
    },
  };
}

function normalizeDb(db: DemoDb): DemoDb {
  const now = new Date().toISOString();
  db.categories = Array.isArray(db.categories) ? db.categories : [];
  db.customers = Array.isArray(db.customers) ? db.customers : [];
  db.notifications = Array.isArray(db.notifications) ? db.notifications : [];
  db.events = Array.isArray(db.events) ? db.events : [];

  // Pastikan kategori default selalu tersedia (ID deterministik).
  const defaultCategories: [string, string][] = [
    [SEED.catFoncup, "Foncup"],
    [SEED.catSignature, "Signature"],
    [SEED.catMinibite, "Minibite"],
  ];
  for (const [index, [id, name]] of defaultCategories.entries()) {
    if (!db.categories.some((category) => category.name.toLowerCase() === name.toLowerCase())) {
      db.categories.push(buildCategory(id, name, index + 1, ""));
    }
  }

  db.products = db.products.map((product) => {
    const category =
      db.categories.find((item) => item.id === product.category_id) ??
      db.categories.find((item) => item.name.toLowerCase() === (product.category ?? "").toLowerCase());
    return {
      ...product,
      category_id: category?.id ?? product.category_id ?? null,
      category: category?.name ?? product.category ?? "Signature",
      variant: product.variant || "",
      price_unit: product.price_unit || "box",
      stock: Number.isFinite(product.stock) ? Math.max(0, Math.floor(product.stock)) : 50,
      is_best_seller: Boolean(product.is_best_seller),
      free_topping: Boolean(product.free_topping),
    };
  });

  db.settings = {
    ...db.settings,
    delivery_fee: Number.isFinite(db.settings?.delivery_fee) ? db.settings.delivery_fee : 10000,
    free_delivery_min: Number.isFinite(db.settings?.free_delivery_min)
      ? db.settings.free_delivery_min
      : 250000,
    bank_name: db.settings?.bank_name ?? "BCA",
    bank_account_number: db.settings?.bank_account_number ?? "1234567890",
    bank_account_name: db.settings?.bank_account_name ?? "Fondante Chocolate by Gungraka",
    qris_note: db.settings?.qris_note ?? "",
  };

  db.orders = db.orders.map((order) => {
    const legacyStatus = String(order.status);
    let status: OrderStatus = order.status;
    if (legacyStatus === "received") status = "awaiting_payment";
    const paid =
      order.payment_status === "paid" ||
      (!order.payment_status &&
        ["processing", "baking", "ready", "completed"].includes(status));
    const subtotal =
      Number.isFinite(order.subtotal) && order.subtotal > 0
        ? order.subtotal
        : order.items.reduce((sum, item) => sum + item.subtotal, 0);
    return {
      ...order,
      customer_id: order.customer_id ?? null,
      subtotal,
      discount: order.discount ?? 0,
      delivery_fee: order.delivery_fee ?? 0,
      points_used: order.points_used ?? 0,
      points_earned: order.points_earned ?? pointsEarned(order.total),
      points_awarded: order.points_awarded ?? paid,
      points_refunded: order.points_refunded ?? false,
      delivery_method: order.delivery_method ?? "pickup",
      recipient_name: order.recipient_name ?? "",
      recipient_phone: order.recipient_phone ?? "",
      delivery_address: order.delivery_address ?? "",
      delivery_notes: order.delivery_notes ?? "",
      payment_method: order.payment_method ?? "transfer",
      payment_status: order.payment_status ?? (paid ? "paid" : "unpaid"),
      payment_proof_url: order.payment_proof_url ?? "",
      paid_at: order.paid_at ?? (paid ? order.created_at : null),
      stock_applied: order.stock_applied ?? paid,
      status,
      updated_at: order.updated_at ?? order.created_at ?? now,
    };
  });

  return db;
}

async function writeDb(db: DemoDb) {
  await fs.mkdir(DB_DIR, { recursive: true });
  const tempPath = `${DB_PATH}.${randomUUID()}.tmp`;
  try {
    await fs.writeFile(tempPath, JSON.stringify(db, null, 2), "utf8");
    await fs.rename(tempPath, DB_PATH);
  } catch (error) {
    await fs.unlink(tempPath).catch(() => undefined);
    throw error;
  }
}

async function persist(db: DemoDb) {
  try {
    await writeDb(db);
  } catch (error) {
    if (DB_DIR !== FALLBACK_DB_DIR && isReadOnlyFsError(error)) {
      DB_DIR = FALLBACK_DB_DIR;
      DB_PATH = path.join(DB_DIR, "db.json");
      console.warn(
        "Mode Demo: folder .data tidak bisa ditulis (filesystem read-only). " +
          "Data sementara disimpan di " + FALLBACK_DB_DIR + ". Gunakan Supabase untuk data permanen.",
      );
      await writeDb(db);
      return;
    }
    throw error;
  }
}

async function load(): Promise<DemoDb> {
  try {
    const raw = await fs.readFile(DB_PATH, "utf8");
    return normalizeDb(JSON.parse(raw) as DemoDb);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") {
      throw new Error(
        "Data demo tidak dapat dibaca. Periksa file .data/db.json atau hapus file tersebut untuk membuat data baru.",
      );
    }
    const seed = normalizeDb(buildSeed());
    await persist(seed);
    return seed;
  }
}

export async function readDemoDb(): Promise<DemoDb> {
  return load();
}

async function mutate<T>(fn: (db: DemoDb) => T | Promise<T>): Promise<T> {
  const task = queue.then(async () => {
    const db = await load();
    const result = await fn(db);
    await persist(db);
    return result;
  });
  queue = task.catch(() => undefined);
  return task;
}

function uniqueSlug(db: DemoDb, name: string, excludeId?: string): string {
  const base = slugify(name) || "produk";
  let slug = base;
  let counter = 2;
  while (db.products.some((product) => product.slug === slug && product.id !== excludeId)) {
    slug = `${base}-${counter}`;
    counter += 1;
  }
  return slug;
}

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function pushEvent(db: DemoDb, order: OrderWithItems, status: OrderEvent["status"], note: string) {
  db.events.push({
    id: randomUUID(),
    order_id: order.id,
    status,
    note,
    created_at: new Date().toISOString(),
  });
}

function pushNotification(
  db: DemoDb,
  input: {
    customer_id: string;
    order?: OrderWithItems;
    title: string;
    body: string;
    type: Notification["type"];
  },
) {
  db.notifications.push({
    id: randomUUID(),
    customer_id: input.customer_id,
    order_id: input.order?.id ?? null,
    order_number: input.order?.order_number ?? "",
    title: input.title,
    body: input.body,
    type: input.type,
    is_read: false,
    created_at: new Date().toISOString(),
  });
}

function publicCustomer(customer: DemoCustomer): Customer {
  return {
    id: customer.id,
    name: customer.name,
    email: customer.email,
    phone: customer.phone,
    member_code: customer.member_code,
    points: customer.points,
    total_spent: customer.total_spent,
    total_orders: customer.total_orders,
    provider: customer.provider,
    created_at: customer.created_at,
    updated_at: customer.updated_at,
  };
}

function withEvents(db: DemoDb, order: OrderWithItems): OrderWithItems {
  return clone({
    ...order,
    events: db.events
      .filter((event) => event.order_id === order.id)
      .sort((a, b) => a.created_at.localeCompare(b.created_at)),
  });
}

export const demoRepository = {
  mode: "demo" as const,

  // ── Products ──────────────────────────────────────────────────────────────
  async getProducts(includeUnavailable = false): Promise<Product[]> {
    const db = await load();
    return clone(
      db.products.filter(
        (product) => includeUnavailable || effectiveAvailable(product),
      ),
    ).sort((a, b) => a.created_at.localeCompare(b.created_at));
  },

  async getProductBySlug(slug: string): Promise<Product | null> {
    const db = await load();
    return clone(db.products.find((product) => product.slug === slug) ?? null);
  },

  async getProductById(id: string): Promise<Product | null> {
    const db = await load();
    return clone(db.products.find((product) => product.id === id) ?? null);
  },

  async createProduct(input: ProductInput): Promise<Product> {
    return mutate((db) => {
      const now = new Date().toISOString();
      const product: Product = {
        id: randomUUID(),
        name: input.name,
        slug: uniqueSlug(db, input.name),
        description: input.description,
        category_id: input.category_id,
        category: input.category,
        variant: input.variant,
        price: input.price,
        price_unit: input.price_unit,
        image_url: input.image_url,
        stock: Math.max(0, Math.floor(input.stock)),
        is_available: input.is_available,
        is_best_seller: input.is_best_seller,
        free_topping: input.free_topping,
        created_at: now,
        updated_at: now,
      };
      db.products.push(product);
      return clone(product);
    });
  },

  async updateProduct(id: string, input: ProductInput): Promise<Product> {
    return mutate((db) => {
      const product = db.products.find((item) => item.id === id);
      if (!product) throw new Error("Produk tidak ditemukan.");
      product.name = input.name;
      product.slug = uniqueSlug(db, input.slug || input.name, id);
      product.description = input.description;
      product.category_id = input.category_id;
      product.category = input.category;
      product.variant = input.variant;
      product.price = input.price;
      product.price_unit = input.price_unit;
      product.image_url = input.image_url;
      product.stock = Math.max(0, Math.floor(input.stock));
      product.is_available = input.is_available;
      product.is_best_seller = input.is_best_seller;
      product.free_topping = input.free_topping;
      product.updated_at = new Date().toISOString();
      return clone(product);
    });
  },

  async setProductAvailability(id: string, available: boolean): Promise<void> {
    await mutate((db) => {
      const product = db.products.find((item) => item.id === id);
      if (!product) throw new Error("Produk tidak ditemukan.");
      product.is_available = available;
      product.updated_at = new Date().toISOString();
    });
  },

  async setProductStock(id: string, stock: number): Promise<Product> {
    return mutate((db) => {
      const product = db.products.find((item) => item.id === id);
      if (!product) throw new Error("Produk tidak ditemukan.");
      product.stock = Math.max(0, Math.floor(stock));
      product.updated_at = new Date().toISOString();
      return clone(product);
    });
  },

  async adjustProductStock(id: string, delta: number): Promise<Product> {
    return mutate((db) => {
      const product = db.products.find((item) => item.id === id);
      if (!product) throw new Error("Produk tidak ditemukan.");
      product.stock = Math.max(0, Math.floor(product.stock + delta));
      product.updated_at = new Date().toISOString();
      return clone(product);
    });
  },

  async deleteProduct(id: string): Promise<void> {
    await mutate((db) => {
      db.products = db.products.filter((item) => item.id !== id);
      db.orders.forEach((order) => {
        order.items.forEach((item) => {
          if (item.product_id === id) item.product_id = null;
        });
      });
    });
  },

  // ── Categories ────────────────────────────────────────────────────────────
  async getCategories(): Promise<Category[]> {
    const db = await load();
    return clone(db.categories).sort(
      (a, b) => a.sort_order - b.sort_order || a.name.localeCompare(b.name),
    );
  },

  async createCategory(input: CategoryInput): Promise<Category> {
    return mutate((db) => {
      const name = input.name.trim();
      if (db.categories.some((category) => category.name.toLowerCase() === name.toLowerCase())) {
        throw new Error("Kategori dengan nama tersebut sudah ada.");
      }
      const now = new Date().toISOString();
      const category: Category = {
        id: randomUUID(),
        name,
        slug: slugify(name) || `kategori-${db.categories.length + 1}`,
        description: input.description,
        sort_order: input.sort_order,
        is_active: input.is_active,
        created_at: now,
        updated_at: now,
      };
      db.categories.push(category);
      return clone(category);
    });
  },

  async updateCategory(id: string, input: CategoryInput): Promise<Category> {
    return mutate((db) => {
      const category = db.categories.find((item) => item.id === id);
      if (!category) throw new Error("Kategori tidak ditemukan.");
      const name = input.name.trim();
      if (
        db.categories.some(
          (item) => item.id !== id && item.name.toLowerCase() === name.toLowerCase(),
        )
      ) {
        throw new Error("Kategori dengan nama tersebut sudah ada.");
      }
      const previousName = category.name;
      category.name = name;
      category.slug = slugify(name) || category.slug;
      category.description = input.description;
      category.sort_order = input.sort_order;
      category.is_active = input.is_active;
      category.updated_at = new Date().toISOString();
      db.products.forEach((product) => {
        if (product.category_id === id) product.category = name;
        else if (!product.category_id && product.category === previousName) product.category = name;
      });
      return clone(category);
    });
  },

  async deleteCategory(id: string): Promise<void> {
    await mutate((db) => {
      db.categories = db.categories.filter((category) => category.id !== id);
      db.products.forEach((product) => {
        if (product.category_id === id) product.category_id = null;
      });
    });
  },

  // ── Customers ─────────────────────────────────────────────────────────────
  async getCustomerById(id: string): Promise<Customer | null> {
    const db = await load();
    const customer = db.customers.find((item) => item.id === id);
    return customer ? publicCustomer(customer) : null;
  },

  async getCustomerByEmail(email: string): Promise<Customer | null> {
    const db = await load();
    const customer = db.customers.find((item) => item.email === normalizeEmail(email));
    return customer ? publicCustomer(customer) : null;
  },

  async getCustomers(): Promise<Customer[]> {
    const db = await load();
    return clone(db.customers.map(publicCustomer)).sort((a, b) =>
      b.created_at.localeCompare(a.created_at),
    );
  },

  async updateCustomerProfile(id: string, input: UpdateCustomerInput): Promise<Customer> {
    return mutate((db) => {
      const customer = db.customers.find((item) => item.id === id);
      if (!customer) throw new Error("Akun tidak ditemukan.");
      customer.name = input.name;
      customer.phone = normalizePhone(input.phone);
      customer.updated_at = new Date().toISOString();
      return publicCustomer(customer);
    });
  },

  // ── Notifications ─────────────────────────────────────────────────────────
  async getNotifications(customerId: string): Promise<Notification[]> {
    const db = await load();
    return clone(
      db.notifications
        .filter((item) => item.customer_id === customerId)
        .sort((a, b) => b.created_at.localeCompare(a.created_at)),
    );
  },

  async getUnreadNotificationCount(customerId: string): Promise<number> {
    const db = await load();
    return db.notifications.filter((item) => item.customer_id === customerId && !item.is_read)
      .length;
  },

  async markNotificationsRead(customerId: string): Promise<void> {
    await mutate((db) => {
      db.notifications.forEach((item) => {
        if (item.customer_id === customerId) item.is_read = true;
      });
    });
  },

  async markNotificationRead(customerId: string, notificationId: string): Promise<void> {
    await mutate((db) => {
      const item = db.notifications.find(
        (row) => row.id === notificationId && row.customer_id === customerId,
      );
      if (item) item.is_read = true;
    });
  },

  // ── Orders ────────────────────────────────────────────────────────────────
  async createOrder(payload: CreateOrderPayload): Promise<{ id: string; orderNumber: string }> {
    return mutate((db) => {
      if (!payload.items.length) throw new Error("Keranjang masih kosong.");
      const customer = db.customers.find((item) => item.id === payload.customer_id);
      if (!customer) throw new Error("Akun customer tidak ditemukan. Silakan login ulang.");

      const orderId = randomUUID();
      const now = new Date().toISOString();
      const items: OrderItem[] = [];

      for (const line of payload.items) {
        const product = db.products.find((item) => item.id === line.product_id);
        if (!product) throw new Error("Ada produk yang tidak ditemukan.");
        if (!effectiveAvailable(product)) {
          throw new Error(`${product.name} sedang tidak tersedia (stok habis).`);
        }
        if (!Number.isInteger(line.quantity) || line.quantity < 1 || line.quantity > 50) {
          throw new Error("Jumlah produk tidak valid.");
        }
        if (line.quantity > product.stock) {
          throw new Error(`Stok ${product.name} hanya tersisa ${product.stock}.`);
        }
        items.push({
          id: randomUUID(),
          order_id: orderId,
          product_id: product.id,
          product_name: product.name,
          unit_price: product.price,
          quantity: line.quantity,
          subtotal: product.price * line.quantity,
        });
      }

      const subtotal = items.reduce((sum, item) => sum + item.subtotal, 0);
      const deliveryMethod = payload.delivery_method;
      let deliveryFee = 0;
      if (deliveryMethod === "delivery") {
        const freeMin = db.settings.free_delivery_min || 0;
        deliveryFee = freeMin > 0 && subtotal >= freeMin ? 0 : db.settings.delivery_fee || 0;
      }

      const redeemaable = maxRedeemablePoints(customer.points, subtotal + deliveryFee);
      const pointsUsed = Math.max(0, Math.min(Math.floor(payload.points_used || 0), redeemaable));
      if (payload.points_used > 0 && pointsUsed < Math.floor(payload.points_used)) {
        throw new Error("Poin yang ditukar melebihi poin yang tersedia.");
      }
      const discount = pointsToDiscount(pointsUsed);
      const total = Math.max(0, subtotal + deliveryFee - discount);

      let orderNumber = orderNumberDemo();
      while (db.orders.some((order) => order.order_number === orderNumber)) {
        orderNumber = orderNumberDemo();
      }

      if (pointsUsed > 0) {
        customer.points = Math.max(0, customer.points - pointsUsed);
        customer.updated_at = now;
      }

      const order: OrderWithItems = {
        id: orderId,
        order_number: orderNumber,
        customer_id: customer.id,
        customer_name: payload.customer_name || customer.name,
        customer_phone: normalizePhone(payload.customer_phone || customer.phone),
        needed_date: payload.needed_date,
        needed_time: payload.needed_time,
        notes: payload.notes,
        subtotal,
        discount,
        delivery_fee: deliveryFee,
        total,
        points_used: pointsUsed,
        points_earned: pointsEarned(total),
        points_awarded: false,
        points_refunded: false,
        delivery_method: deliveryMethod,
        recipient_name: deliveryMethod === "delivery" ? payload.recipient_name : "",
        recipient_phone: deliveryMethod === "delivery" ? normalizePhone(payload.recipient_phone) : "",
        delivery_address: deliveryMethod === "delivery" ? payload.delivery_address : "",
        delivery_notes: deliveryMethod === "delivery" ? payload.delivery_notes : "",
        payment_method: payload.payment_method,
        payment_status: "unpaid",
        payment_proof_url: "",
        paid_at: null,
        stock_applied: false,
        status: "awaiting_payment",
        created_at: now,
        updated_at: now,
        items,
      };
      db.orders.unshift(order);
      pushEvent(db, order, "awaiting_payment", "Pesanan dibuat dan menunggu pembayaran.");
      pushNotification(db, {
        customer_id: customer.id,
        order,
        title: "Pesanan dibuat",
        body: `Pesanan ${order.order_number} berhasil dibuat. Selesaikan pembayaran agar kami dapat memprosesnya.`,
        type: "order",
      });
      return { id: order.id, orderNumber: order.order_number };
    });
  },

  async submitPaymentProof(orderId: string, proofUrl: string): Promise<void> {
    await mutate((db) => {
      const order = db.orders.find((item) => item.id === orderId);
      if (!order) throw new Error("Pesanan tidak ditemukan.");
      if (order.payment_status === "paid") throw new Error("Pesanan ini sudah dibayar.");
      order.payment_proof_url = proofUrl;
      order.payment_status = "pending_verification";
      order.updated_at = new Date().toISOString();
      pushEvent(db, order, "payment", "Bukti pembayaran diunggah, menunggu verifikasi admin.");
      if (order.customer_id) {
        pushNotification(db, {
          customer_id: order.customer_id,
          order,
          title: "Bukti pembayaran diterima",
          body: `Bukti pembayaran pesanan ${order.order_number} sudah kami terima dan sedang diverifikasi.`,
          type: "payment",
        });
      }
    });
  },

  async verifyPayment(orderId: string, approve: boolean): Promise<void> {
    await mutate((db) => {
      const order = db.orders.find((item) => item.id === orderId);
      if (!order) throw new Error("Pesanan tidak ditemukan.");
      const now = new Date().toISOString();

      if (approve) {
        if (order.payment_status === "paid") return;
        if (!order.stock_applied) {
          const shortages: string[] = [];
          for (const item of order.items) {
            if (!item.product_id) continue;
            const product = db.products.find((row) => row.id === item.product_id);
            if (!product) continue;
            if (product.stock < item.quantity) {
              shortages.push(`${product.name} (sisa ${product.stock})`);
            }
          }
          if (shortages.length > 0) {
            throw new Error(`Stok tidak mencukupi: ${shortages.join(", ")}.`);
          }
          for (const item of order.items) {
            if (!item.product_id) continue;
            const product = db.products.find((row) => row.id === item.product_id);
            if (!product) continue;
            product.stock = Math.max(0, product.stock - item.quantity);
            product.updated_at = now;
          }
          order.stock_applied = true;
        }

        const customer = order.customer_id
          ? db.customers.find((item) => item.id === order.customer_id)
          : null;
        if (customer && !order.points_awarded) {
          customer.points += order.points_earned;
          customer.total_spent += order.total;
          customer.total_orders += 1;
          customer.updated_at = now;
          order.points_awarded = true;
          pushNotification(db, {
            customer_id: customer.id,
            order,
            title: `Kamu mendapat ${order.points_earned} poin`,
            body: `Terima kasih! ${order.points_earned} poin dari pesanan ${order.order_number} sudah masuk ke member card kamu.`,
            type: "points",
          });
        }

        order.payment_status = "paid";
        order.paid_at = now;
        if (order.status === "awaiting_payment" || order.status === "cancelled") {
          order.status = "paid";
        }
        order.updated_at = now;
        pushEvent(db, order, "paid", "Pembayaran berhasil diverifikasi.");
        if (customer) {
          pushNotification(db, {
            customer_id: customer.id,
            order,
            title: "Pembayaran berhasil",
            body: `Pembayaran pesanan ${order.order_number} sudah diverifikasi. Pesanan akan segera diproses.`,
            type: "payment",
          });
        }
        return;
      }

      // Reject payment.
      if (order.payment_status === "rejected") return;
      order.payment_status = "rejected";
      order.status = "cancelled";
      order.updated_at = now;
      const customer = order.customer_id
        ? db.customers.find((item) => item.id === order.customer_id)
        : null;
      if (customer && order.points_used > 0 && !order.points_refunded) {
        customer.points += order.points_used;
        customer.updated_at = now;
        order.points_refunded = true;
      }
      pushEvent(db, order, "cancelled", "Pembayaran ditolak. Pesanan dibatalkan.");
      if (customer) {
        pushNotification(db, {
          customer_id: customer.id,
          order,
          title: "Pembayaran ditolak",
          body: `Pembayaran pesanan ${order.order_number} tidak dapat diverifikasi. Silakan unggah bukti ulang atau hubungi kami.`,
          type: "payment",
        });
      }
    });
  },

  async getOrderForCustomer(orderNumber: string, phone: string): Promise<OrderWithItems | null> {
    const db = await load();
    const normalized = normalizePhone(phone);
    const order = db.orders.find(
      (item) =>
        item.order_number.toUpperCase() === orderNumber.trim().toUpperCase() &&
        normalizePhone(item.customer_phone) === normalized,
    );
    return order ? withEvents(db, order) : null;
  },

  async getOrderForCustomerAccount(
    orderNumber: string,
    customerId: string,
  ): Promise<OrderWithItems | null> {
    const db = await load();
    const order = db.orders.find(
      (item) =>
        item.order_number.toUpperCase() === orderNumber.trim().toUpperCase() &&
        item.customer_id === customerId,
    );
    return order ? withEvents(db, order) : null;
  },

  async getOrdersByCustomer(customerId: string): Promise<OrderWithItems[]> {
    const db = await load();
    return db.orders
      .filter((order) => order.customer_id === customerId)
      .map((order) => withEvents(db, order))
      .sort((a, b) => b.created_at.localeCompare(a.created_at));
  },

  async getOrders(): Promise<OrderWithItems[]> {
    const db = await load();
    return clone(db.orders).sort((a, b) => b.created_at.localeCompare(a.created_at));
  },

  async getOrderById(id: string): Promise<OrderWithItems | null> {
    const db = await load();
    const order = db.orders.find((item) => item.id === id);
    return order ? withEvents(db, order) : null;
  },

  async updateOrderStatus(id: string, status: OrderStatus): Promise<void> {
    await mutate((db) => {
      const order = db.orders.find((item) => item.id === id);
      if (!order) throw new Error("Pesanan tidak ditemukan.");
      if (order.status === status) return;
      if (
        ["paid", "processing", "baking", "ready", "completed"].includes(status) &&
        order.payment_status !== "paid"
      ) {
        throw new Error("Verifikasi pembayaran terlebih dahulu sebelum memproses pesanan.");
      }
      order.status = status;
      order.updated_at = new Date().toISOString();
      pushEvent(db, order, status, `Status pesanan diperbarui menjadi ${status}.`);
      if (order.customer_id) {
        const messages: Partial<Record<OrderStatus, { title: string; body: string }>> = {
          paid: {
            title: "Pembayaran berhasil",
            body: `Pesanan ${order.order_number} sudah dibayar dan akan segera diproses.`,
          },
          processing: {
            title: "Pesanan diproses",
            body: `Pesanan ${order.order_number} mulai diproses oleh dapur kami.`,
          },
          baking: {
            title: "Pesanan sedang dibuat",
            body: `Pesanan ${order.order_number} sedang dibuat fresh.`,
          },
          ready: {
            title: "Pesanan siap!",
            body:
              order.delivery_method === "delivery"
                ? `Pesanan ${order.order_number} siap dikirim. Kurir akan segera menghubungi kamu.`
                : `Pesanan ${order.order_number} siap diambil di toko.`,
          },
          completed: {
            title: "Pesanan selesai",
            body: `Pesanan ${order.order_number} telah selesai. Terima kasih sudah memesan!`,
          },
          cancelled: {
            title: "Pesanan dibatalkan",
            body: `Pesanan ${order.order_number} telah dibatalkan.`,
          },
        };
        const message = messages[status];
        if (message) {
          pushNotification(db, {
            customer_id: order.customer_id,
            order,
            title: message.title,
            body: message.body,
            type: status === "ready" || status === "completed" ? "order" : "system",
          });
        }
      }
    });
  },

  async deleteOrder(id: string): Promise<void> {
    await mutate((db) => {
      db.orders = db.orders.filter((order) => order.id !== id);
      db.events = db.events.filter((event) => event.order_id !== id);
      db.notifications = db.notifications.filter((item) => item.order_id !== id);
    });
  },

  // ── Inventory (bahan baku) ────────────────────────────────────────────────
  async getInventory(): Promise<InventoryItem[]> {
    const db = await load();
    return clone(db.inventory).sort((a, b) => a.name.localeCompare(b.name));
  },

  async createInventory(input: InventoryInput): Promise<InventoryItem> {
    return mutate((db) => {
      if (db.inventory.some((item) => item.name.toLowerCase() === input.name.toLowerCase())) {
        throw new Error("Bahan baku dengan nama tersebut sudah ada.");
      }
      const now = new Date().toISOString();
      const item: InventoryItem = {
        id: randomUUID(),
        ...input,
        created_at: now,
        updated_at: now,
      };
      db.inventory.push(item);
      return clone(item);
    });
  },

  async updateInventory(id: string, input: InventoryInput): Promise<InventoryItem> {
    return mutate((db) => {
      const item = db.inventory.find((row) => row.id === id);
      if (!item) throw new Error("Bahan baku tidak ditemukan.");
      if (
        db.inventory.some(
          (row) => row.id !== id && row.name.toLowerCase() === input.name.toLowerCase(),
        )
      ) {
        throw new Error("Bahan baku dengan nama tersebut sudah ada.");
      }
      Object.assign(item, input, { updated_at: new Date().toISOString() });
      return clone(item);
    });
  },

  async deleteInventory(id: string): Promise<void> {
    await mutate((db) => {
      db.inventory = db.inventory.filter((item) => item.id !== id);
    });
  },

  // ── Settings ──────────────────────────────────────────────────────────────
  async getSettings(): Promise<StoreSettings> {
    const db = await load();
    return clone(db.settings);
  },

  async updateSettings(input: SettingsInput): Promise<StoreSettings> {
    return mutate((db) => {
      db.settings = { ...db.settings, ...input, updated_at: new Date().toISOString() };
      return clone(db.settings);
    });
  },
};

// ── Demo customer credentials (hanya mode demo) ─────────────────────────────
export async function verifyDemoCustomer(email: string, password: string) {
  const db = await load();
  const normalizedEmail = normalizeEmail(email);
  const customer = db.customers.find((item) => item.email === normalizedEmail);
  if (!customer) return null;
  const hash = hashPassword(password, customer.salt);
  const expected = Buffer.from(customer.password_hash, "hex");
  const provided = Buffer.from(hash, "hex");
  if (expected.length !== provided.length) return null;
  if (!timingSafeEqual(expected, provided)) return null;
  return publicCustomer(customer);
}

export async function registerDemoCustomer(input: {
  name: string;
  email: string;
  phone: string;
  password: string;
}): Promise<Customer> {
  return mutate((db) => {
    const email = normalizeEmail(input.email);
    if (db.customers.some((item) => item.email === email)) {
      throw new Error("Email sudah terdaftar. Silakan login.");
    }
    const now = new Date().toISOString();
    const salt = randomUUID().replace(/-/g, "");
    let code = memberCode();
    while (db.customers.some((item) => item.member_code === code)) {
      code = memberCode();
    }
    const customer: DemoCustomer = {
      id: randomUUID(),
      name: input.name,
      email,
      phone: normalizePhone(input.phone),
      member_code: code,
      points: 0,
      total_spent: 0,
      total_orders: 0,
      provider: "password",
      salt,
      password_hash: hashPassword(input.password, salt),
      google_id: null,
      created_at: now,
      updated_at: now,
    };
    db.customers.push(customer);
    return publicCustomer(customer);
  });
}

export async function upsertDemoGoogleCustomer(input: {
  name: string;
  email: string;
  googleId: string;
}): Promise<Customer> {
  return mutate((db) => {
    const email = normalizeEmail(input.email);
    const existing = db.customers.find(
      (item) => item.email === email || item.google_id === input.googleId,
    );
    if (existing) {
      existing.google_id = input.googleId;
      existing.provider = "google";
      existing.name = input.name || existing.name;
      existing.updated_at = new Date().toISOString();
      return publicCustomer(existing);
    }
    const now = new Date().toISOString();
    const salt = randomUUID().replace(/-/g, "");
    let code = memberCode();
    while (db.customers.some((item) => item.member_code === code)) {
      code = memberCode();
    }
    const customer: DemoCustomer = {
      id: randomUUID(),
      name: input.name || "Member Fondante",
      email,
      phone: "",
      member_code: code,
      points: 0,
      total_spent: 0,
      total_orders: 0,
      provider: "google",
      salt,
      password_hash: hashPassword(randomUUID(), salt),
      google_id: input.googleId,
      created_at: now,
      updated_at: now,
    };
    db.customers.push(customer);
    return publicCustomer(customer);
  });
}

export async function verifyDemoAdmin(email: string, password: string) {
  const db = await load();
  const normalizedEmail = email.trim().toLowerCase();
  if (normalizedEmail !== db.admin.email) return null;
  const hash = hashPassword(password, db.admin.salt);
  const expected = Buffer.from(db.admin.password_hash, "hex");
  const provided = Buffer.from(hash, "hex");
  if (expected.length !== provided.length) return null;
  if (!timingSafeEqual(expected, provided)) return null;
  return { email: db.admin.email, full_name: db.admin.full_name };
}

export async function getDemoAdminProfile() {
  const db = await load();
  return { email: db.admin.email, full_name: db.admin.full_name };
}

export async function getDemoCustomerAccount(email: string) {
  const db = await load();
  const customer = db.customers.find((item) => item.email === normalizeEmail(email));
  return customer ? publicCustomer(customer) : null;
}

export type { DemoDb };
export type DemoRepository = typeof demoRepository;
export type { Order };
export const DEMO_TODAY = todayISO;

// Backwards-compatible alias for the payment status type used above.
export type { PaymentStatus };
