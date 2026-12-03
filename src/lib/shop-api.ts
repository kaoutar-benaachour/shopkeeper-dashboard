import { format, subDays } from "date-fns";

import { apiRequest, getAllPages } from "@/lib/api";
import type { Product, Sale } from "@/data/shop-data";
import type { ShopSettingsValues, ProfileValues, SecurityValues } from "@/lib/settings-validation";

export type ApiProduct = {
  id: number;
  name: string;
  category: string;
  price: number | string;
  stock_quantity: number;
};

export type ApiSale = {
  id: number;
  product_id: number;
  customer_name: string | null;
  quantity: number;
  total: number | string;
  created_at: string;
  product?: ApiProduct;
};

export type ApiShopSettings = {
  id: number;
  shop_name: string;
  city: string;
  currency: "MAD" | "EUR" | "USD";
  low_stock_threshold: number | string;
};

// The profile information Laravel sends back.
export type ApiProfile = {
  name: string;
  email: string;
  phone: string | null;
  profile_photo_url: string | null;
  is_demo: boolean;
};

export function mapProduct(product: ApiProduct): Product {
  return {
    id: String(product.id),
    name: product.name,
    category: product.category,
    price: Number(product.price),
    stock: Number(product.stock_quantity),
  };
}

export function mapSale(sale: ApiSale): Sale {
  return {
    id: String(sale.id),
    date: sale.created_at,
    productId: String(sale.product_id),
    productName: sale.product?.name ?? "Unknown product",
    quantity: Number(sale.quantity),
    total: Number(sale.total),
    customer: sale.customer_name || "Walk-in customer",
  };
}

export async function fetchProducts(search?: string): Promise<Product[]> {
  // Laravel's products endpoint searches name and category when given this query parameter.
  const query = search?.trim() ? `?${new URLSearchParams({ search: search.trim() })}` : "";
  const products = await getAllPages<ApiProduct>(`/products${query}`);
  return products.map(mapProduct);
}

export type SalesPage = {
  data: Sale[];
  currentPage: number;
  lastPage: number;
  total: number;
  filteredRevenue: number;
};

export async function fetchSales(
  filters: { from?: string; to?: string; search?: string; page?: number } = {},
): Promise<SalesPage> {
  const params = new URLSearchParams();
  if (filters.from) params.set("from", filters.from);
  if (filters.to) params.set("to", filters.to);
  if (filters.search) params.set("search", filters.search);
  if (filters.page) params.set("page", String(filters.page));
  const query = params.toString();
  const result = await apiRequest<{
    data: ApiSale[];
    current_page: number;
    last_page: number;
    total: number;
    filtered_revenue: number | string;
  }>(`/sales${query ? `?${query}` : ""}`);

  return {
    data: result.data.map(mapSale),
    currentPage: result.current_page,
    lastPage: result.last_page,
    total: result.total,
    filteredRevenue: Number(result.filtered_revenue),
  };
}

export async function createProduct(product: Omit<Product, "id">): Promise<Product> {
  const savedProduct = await apiRequest<ApiProduct>("/products", {
    method: "POST",
    body: JSON.stringify({
      name: product.name,
      category: product.category,
      price: product.price,
      stock_quantity: product.stock,
    }),
  });

  return mapProduct(savedProduct);
}

export async function updateProduct(id: string, product: Omit<Product, "id">): Promise<Product> {
  const savedProduct = await apiRequest<ApiProduct>(`/products/${id}`, {
    method: "PUT",
    body: JSON.stringify({
      name: product.name,
      category: product.category,
      price: product.price,
      stock_quantity: product.stock,
    }),
  });

  return mapProduct(savedProduct);
}

export async function deleteProduct(id: string): Promise<void> {
  await apiRequest<void>(`/products/${id}`, {
    method: "DELETE",
  });
}

export async function createSale(
  productId: string,
  quantity: number,
  customerName: string,
): Promise<Sale> {
  const sale = await apiRequest<ApiSale>("/sales", {
    method: "POST",
    body: JSON.stringify({
      product_id: Number(productId),
      customer_name: customerName.trim() || null,
      quantity,
    }),
  });

  return mapSale(sale);
}

type ApiDashboardResponse = {
  sales_today: number | string;
  products_in_stock: number;
  low_stock_count: number;
  orders_this_week: number;
  latest_sales: ApiSale[];
  sales_last_30_days: {
    date: string;
    total: number | string;
  }[];
};

export type DashboardData = {
  salesToday: number;
  productsInStock: number;
  lowStockCount: number;
  ordersThisWeek: number;
  latestSales: Sale[];
  chartData: { date: string; sales: number }[];
};

export async function fetchDashboardData(): Promise<DashboardData> {
  const dashboard = await apiRequest<ApiDashboardResponse>("/dashboard");
  const totalsByDate = new Map<string, number>(
    dashboard.sales_last_30_days.map((day) => [day.date, Number(day.total)] as const),
  );
  const today = new Date();
  const chartData = Array.from({ length: 30 }, (_, index) => {
    const day = subDays(today, 29 - index);
    const dateKey = format(day, "yyyy-MM-dd");

    return { date: format(day, "MMM d"), sales: totalsByDate.get(dateKey) ?? 0 };
  });

  return {
    salesToday: Number(dashboard.sales_today),
    productsInStock: dashboard.products_in_stock,
    lowStockCount: dashboard.low_stock_count,
    ordersThisWeek: dashboard.orders_this_week,
    latestSales: dashboard.latest_sales.map(mapSale),
    chartData,
  };
}

export function sendPasswordResetLink(email: string): Promise<{ message: string }> {
  return apiRequest<{ message: string }>("/forgot-password", {
    method: "POST",
    body: JSON.stringify({ email }),
    token: null,
  });
}

export function resetPassword(values: {
  token: string;
  email: string;
  password: string;
  passwordConfirmation: string;
}): Promise<{ message: string }> {
  return apiRequest<{ message: string }>("/reset-password", {
    method: "POST",
    body: JSON.stringify({
      token: values.token,
      email: values.email,
      password: values.password,
      password_confirmation: values.passwordConfirmation,
    }),
    token: null,
  });
}

// Ask Laravel for the saved shop settings.
export function fetchShopSettings(): Promise<ApiShopSettings> {
  return apiRequest<ApiShopSettings>("/settings/shop");
}

// Send updated settings to Laravel.
export function updateShopSettings(values: ShopSettingsValues): Promise<ApiShopSettings> {
  return apiRequest<ApiShopSettings>("/settings/shop", {
    method: "PUT",
    body: JSON.stringify({
      // Convert the frontend's camelCase names to the API's snake_case names.
      shop_name: values.shopName,
      city: values.city,
      currency: values.currency,
      low_stock_threshold: values.lowStockThreshold,
    }),
  });
}

// Load the signed-in user's profile.
export function fetchProfile(): Promise<ApiProfile> {
  return apiRequest<ApiProfile>("/profile");
}

// Send profile fields and an optional photo to Laravel.
export function updateProfile(values: ProfileValues, photo?: File): Promise<ApiProfile> {
  const body = new FormData();

  // Add the text fields using the names Laravel expects.
  body.append("name", values.name);
  body.append("email", values.email);
  body.append("phone", values.phone);

  // Add the file only if the user selected one.
  if (photo) {
    body.append("profile_photo", photo);
  }

  // Send as POST with _method=PUT.
  // Laravel treats it as PUT, while PHP receives the multipart upload as POST.
  body.append("_method", "PUT");

  return apiRequest<ApiProfile>("/profile", {
    method: "POST",
    body,
  });
}

// Send the password fields to Laravel.
export function updatePassword(values: SecurityValues): Promise<{ message: string }> {
  return apiRequest<{ message: string }>("/settings/password", {
    method: "PUT",
    body: JSON.stringify({
      // Convert the form's camelCase names to Laravel's snake_case names.
      current_password: values.currentPassword,
      new_password: values.newPassword,

      // Laravel's "confirmed" rule expects this exact field name.
      new_password_confirmation: values.confirmPassword,
    }),
  });
}
