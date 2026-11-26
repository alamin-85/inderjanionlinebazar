
const API_URL = process.env.EXPO_PUBLIC_API_URL;


export type Product = {
  id: string;
  name: string;
  bn: string;
  price: number;
  image?: string;
  emoji?: string;
  category: string;
  stock: number;
  description?: string;
  badge?: string;
};


export async function getProducts(): Promise<Product[]> {
  if (!API_URL) {
    throw new Error("API URL is missing. Check your .env file.");
  }

  const response = await fetch(`${API_URL}/api/products`);

  if (!response.ok) {
    throw new Error("Failed to fetch products from server.");
  }

  const data = await response.json();

  if (!data.success || !Array.isArray(data.products)) {
    throw new Error("Invalid products API response.");
  }

  return data.products;
}


export async function getProductById(id: string): Promise<Product> {
  if (!API_URL) {
    throw new Error("API URL is missing. Check your .env file.");
  }

  const response = await fetch(
    `${API_URL}/api/products/${encodeURIComponent(id)}`
  );

  const data = await response.json();

  if (!response.ok || !data.success || !data.product) {
    throw new Error(data.message || "Product details could not be loaded.");
  }

  return data.product;
}

