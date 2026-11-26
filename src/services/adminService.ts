
import { authClient } from "@/lib/auth-client";

const API_URL = process.env.EXPO_PUBLIC_API_URL;

export type AdminProfile = {
  id: string;
  name: string;
  email: string;
  role: "super_admin" | "admin" | "manager" | "staff";
  image: string | null;
};

export type AdminStatistics = {
  totalOrders: number;
  pendingOrders: number;
  confirmedOrders: number;
  processingOrders: number;
  shippedOrders: number;
  deliveredOrders: number;
  cancelledOrders: number;
  unpaidOrders: number;
  totalPaidOrders: number;
  totalRevenue: number;
  currency: string;
};

export type AdminOrderItem = {
  productId: string;
  name: string;
  banglaName?: string;
  price: number;
  quantity: number;
  subtotal: number;
};

export type AdminOrder = {
  _id: string;
  orderNumber: string;
  customer: {
    name: string;
    phone: string;
    address: string;
  };
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: string;
  orderStatus: string;
  createdAt: string;

    items: AdminOrderItem[];
deliveryCharge: number;
deliveryNote?: string;
coordinates?: {
  latitude: number;
  longitude: number;
} | null;
updatedAt?: string;
};

type OrderStatus =
  | "pending"
  | "confirmed"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled";

type PaymentStatus =
  | "unpaid"
  | "paid"
  | "failed"
  | "refunded";


// Common Admin API Request
async function adminFetch<T>(
  endpoint: string,
  method: "GET" | "PATCH" = "GET",
  body?: Record<string, unknown>
): Promise<T> {
  if (!API_URL) {
    throw new Error("API URL is not configured.");
  }

  const cookies = await authClient.getCookie();

  const response = await fetch(`${API_URL}${endpoint}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(cookies ? { Cookie: cookies } : {}),
    },
    credentials: "omit",
    ...(body ? { body: JSON.stringify(body) } : {}),
  });

  const responseText = await response.text();

  let data: any;

  try {
    data = responseText ? JSON.parse(responseText) : {};
  } catch {
    throw new Error("Invalid server response.");
  }

  if (!response.ok || !data.success) {
    if (response.status === 401) {
      throw new Error("Please login to continue.");
    }

    if (response.status === 403) {
      throw new Error("You do not have admin permission.");
    }

    throw new Error(data.message || "Admin API request failed.");
  }

  return data as T;
}

// Get Admin Profile
export async function getAdminProfile(): Promise<AdminProfile> {
  const data = await adminFetch<{
    success: boolean;
    admin: AdminProfile;
  }>("/api/admin/me");

  return data.admin;
}

// Get Dashboard Statistics
export async function getAdminStatistics(): Promise<AdminStatistics> {
  const data = await adminFetch<{
    success: boolean;
    statistics: AdminStatistics;
  }>("/api/admin/orders/stats");

  return data.statistics;
}

// Get All Orders
export async function getAdminOrders(): Promise<AdminOrder[]> {
  const data = await adminFetch<{
    success: boolean;
    totalOrders: number;
    orders: AdminOrder[];
  }>("/api/admin/orders");

  return data.orders;
}

// Update Order Status
export async function updateOrderStatus(
  orderId: string,
  orderStatus: OrderStatus
): Promise<AdminOrder> {
  const data = await adminFetch<{
    success: boolean;
    message: string;
    order: AdminOrder;
  }>(
    `/api/admin/orders/${orderId}/status`,
    "PATCH",
    { orderStatus }
  );

  return data.order;
}

// Update Payment Status
export async function updatePaymentStatus(
  orderId: string,
  paymentStatus: PaymentStatus
): Promise<AdminOrder> {
  const data = await adminFetch<{
    success: boolean;
    message: string;
    order: AdminOrder;
  }>(
    `/api/admin/orders/${orderId}/payment-status`,
    "PATCH",
    { paymentStatus }
  );

  return data.order;
}

// Get Complete Admin Dashboard Data
export async function getAdminDashboardData() {
  const [admin, statistics, orders] = await Promise.all([
    getAdminProfile(),
    getAdminStatistics(),
    getAdminOrders(),
  ]);

  return {
    admin,
    statistics,
    orders,
  };
}

// Get single order details (Admin)
export const getAdminOrderDetails = async (
  orderId: string
): Promise<AdminOrder> => {
  const data = await adminFetch<{
    success: boolean;
    order: AdminOrder;
  }>(`/api/admin/orders/${orderId}`);

  return data.order;
};
