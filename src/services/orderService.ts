import { authClient } from "@/lib/auth-client";

const API_URL = process.env.EXPO_PUBLIC_API_URL;

export type CreateOrderPayload = {
  customer: {
    name: string;
    phone: string;
    address: string;
  };
  items: {
    productId: string;
    quantity: number;
  }[];
  paymentMethod: "Cash on Delivery" | "bKash" | "Nagad" | "Rocket";
  coordinates: {
    latitude: number;
    longitude: number;
  } | null;
  deliveryNote?: string;
};

export type OrderResponse = {
  success: boolean;
  message: string;
  order?: {
    _id: string;
    orderNumber: string;
    totalAmount: number;
    orderStatus: string;
  };
};

export async function createOrder(
  payload: CreateOrderPayload
): Promise<OrderResponse> {
  if (!API_URL) {
    throw new Error("API URL is missing. Check your .env file.");
  }

  try {
 

    const cookies = await authClient.getCookie();

const response = await fetch(`${API_URL}/api/orders`, {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    ...(cookies ? { Cookie: cookies } : {}),
  },
  credentials: "omit",
  body: JSON.stringify(payload),
});

const responseText = await response.text();

let data: OrderResponse;

try {
  data = JSON.parse(responseText) as OrderResponse;
} catch {
  throw new Error("Server returned an invalid response.");
}

if (!response.ok || !data.success) {
  throw new Error(data.message || "Order placement failed.");
}

return data;
  } catch (error) {
    console.error("Create order error:", error);

    if (error instanceof Error) {
      throw error;
    }

    throw new Error("Something went wrong while placing the order.");
  }
}
