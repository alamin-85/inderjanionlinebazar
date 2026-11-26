
import { authClient } from "@/lib/auth-client";

const API_URL = process.env.EXPO_PUBLIC_API_URL;

export type AdminProductInput = {
  name: string;
  banglaName: string;
  category: string;
  description: string;
  price: number;
  stock: number;
  image: string;
  badge?: string;
  status: "active" | "inactive";
  benefits?: string[];
  usage?: string[];
  supply?: string[];
};

type ApiResponse<T> = {
  success: boolean;
  message?: string;
  [key: string]: unknown;
} & T;

// Common Admin POST Request
async function adminPost<T>(
  endpoint: string,
  body: Record<string, unknown>
): Promise<T> {
  if (!API_URL) {
    throw new Error("API URL is not configured.");
  }

  const cookies = await authClient.getCookie();

  const response = await fetch(`${API_URL}${endpoint}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(cookies ? { Cookie: cookies } : {}),
    },
    credentials: "omit",
    body: JSON.stringify(body),
  });

  const responseText = await response.text();

  let data: ApiResponse<T>;

  try {
    data = responseText
      ? JSON.parse(responseText)
      : ({} as ApiResponse<T>);
  } catch {
    throw new Error("Invalid server response.");
  }

  if (!response.ok || !data.success) {
    if (response.status === 401) {
      throw new Error("Please login to continue.");
    }

    if (response.status === 403) {
      throw new Error("You do not have permission to add products.");
    }

    throw new Error(data.message || "Admin request failed.");
  }

  return data;
}

// Upload Product Image to ImgBB
export async function uploadProductImage(
  image: string,
  mimeType: string
): Promise<string> {
  const data = await adminPost<{
    imageUrl: string;
  }>("/api/admin/upload/image", {
    image,
    mimeType,
  });

  return data.imageUrl;
}

// Create New Product
export async function createAdminProduct(
  product: AdminProductInput
) {
  const data = await adminPost<{
    product: Record<string, unknown>;
  }>("/api/admin/products", {
    ...product,
  });

  return data.product;
}
