
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  Image,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useLocalSearchParams, useRouter } from "expo-router";
import { getProductById, type Product } from "@/services/productService";

const CART_KEY = "@inderjani_cart";
const WISHLIST_KEY = "@inderjani_wishlist";

export default function ProductDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [isFavorite, setIsFavorite] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadProduct() {
      try {
        setLoading(true);
        setError("");

        const data = await getProductById(id);

        if (active) setProduct(data);
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "পণ্যের তথ্য পাওয়া যায়নি।"
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    if (id) loadProduct();

    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    async function checkWishlist() {
      try {
        const saved = await AsyncStorage.getItem(WISHLIST_KEY);
        const ids: string[] = saved ? JSON.parse(saved) : [];
        setIsFavorite(ids.includes(id));
      } catch (err) {
        console.error("Wishlist loading error:", err);
      }
    }

    if (id) checkWishlist();
  }, [id]);

  async function toggleWishlist() {
    try {
      const saved = await AsyncStorage.getItem(WISHLIST_KEY);
      const ids: string[] = saved ? JSON.parse(saved) : [];

      const updated = ids.includes(id)
        ? ids.filter((item) => item !== id)
        : [...ids, id];

      await AsyncStorage.setItem(
        WISHLIST_KEY,
        JSON.stringify(updated)
      );

      setIsFavorite(updated.includes(id));
    } catch {
      Alert.alert("Error", "Wishlist update করা যায়নি।");
    }
  }

  
async function addToCart() {
  if (!product) return;

  if (product.stock < 1) {
    Alert.alert("Out of Stock", "এই পণ্যটি বর্তমানে স্টকে নেই।");
    return;
  }

  try {
    const saved = await AsyncStorage.getItem(CART_KEY);

    const cart: Record<string, number> = saved
      ? JSON.parse(saved)
      : {};

    const currentQuantity = cart[product.id] || 0;
    const newQuantity = currentQuantity + quantity;

    if (newQuantity > product.stock) {
      Alert.alert("Stock Limit", "পর্যাপ্ত স্টক নেই।");
      return;
    }

    cart[product.id] = newQuantity;

    await AsyncStorage.setItem(
      CART_KEY,
      JSON.stringify(cart)
    );

    Alert.alert(
      "Success!",
      "পণ্যটি আপনার Cart-এ যোগ হয়েছে।",
      [
        { text: "Continue Shopping", style: "cancel" },
        {
          text: "View Cart",
          onPress: () => router.replace("/(tabs)")
        },
      ]
    );
  } catch (error) {
    console.error("Add to cart error:", error);

    Alert.alert(
      "Error",
      "Cart-এ পণ্য যোগ করা যায়নি।"
    );
  }
}

async function buyNow() {
  if (!product) return;

  if (product.stock < 1) {
    Alert.alert("Out of Stock", "এই পণ্যটি বর্তমানে স্টকে নেই।");
    return;
  }

  try {
    const checkoutCart = {
      [product.id]: quantity,
    };

    router.push({
      pathname: "/checkout",
      params: {
        cartData: JSON.stringify(checkoutCart),
      },
    });
  } catch (error) {
    console.error("Buy Now error:", error);
    Alert.alert("Error", "Checkout খোলা যায়নি।");
  }
}


  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#087F5B" />
        <Text style={styles.loadingText}>পণ্যের তথ্য লোড হচ্ছে...</Text>
      </View>
    );
  }

  if (error || !product) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorTitle}>Product Not Found!</Text>
        <Text style={styles.description}>
          {error || "এই পণ্যটি পাওয়া যায়নি।"}
        </Text>
        <Pressable style={styles.primaryButton} onPress={() => router.back()}>
          <Text style={styles.primaryButtonText}>Go Back | ফিরে যান</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.headerButton}>
          <Text style={styles.headerIcon}>‹</Text>
        </Pressable>

        <Text style={styles.headerTitle}>
          Product Details | পণ্যের বিবরণ
        </Text>

        <Pressable
          onPress={toggleWishlist}
          style={styles.headerButton}
        >
          <Text style={styles.heartIcon}>
            {isFavorite ? "♥" : "♡"}
          </Text>
        </Pressable>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
       <View style={styles.imageBox}>
  {product.image ? (
    <Image
      source={{ uri: product.image }}
      style={styles.productImage}
      resizeMode="contain"
    />
  ) : (
    <Text style={styles.productEmoji}>
      {product.emoji || "🛍️"}
    </Text>
  )}

  {product.stock > 0 ? (
    <Text style={styles.stockBadge}>
      In Stock | স্টকে আছে
    </Text>
  ) : (
    <Text style={styles.outStockBadge}>
      Out of Stock
    </Text>
  )}
</View>

        <View style={styles.content}>
          <Text style={styles.category}>{product.category}</Text>

          <Text style={styles.productName}>{product.name}</Text>
          <Text style={styles.banglaName}>{product.bn}</Text>

          <Text style={styles.price}>
            ৳{product.price.toLocaleString("en-BD")}
          </Text>

          <View style={styles.divider} />

          <Text style={styles.sectionTitle}>
            Description | পণ্যের বিবরণ
          </Text>

          <Text style={styles.description}>
            {product.description ||
              "এই পণ্যটি Inderjani Online Bazar থেকে সংগ্রহ করুন। আপনার দৈনন্দিন প্রয়োজনের নির্ভরযোগ্য কেনাকাটার ঠিকানা।"}
          </Text>

          <View style={styles.stockRow}>
            <Text style={styles.stockLabel}>Available Stock</Text>
            <Text style={styles.stockValue}>{product.stock} টি</Text>
          </View>

          <View style={styles.divider} />

          <Text style={styles.sectionTitle}>
            Select Quantity | পরিমাণ নির্বাচন
          </Text>

          <View style={styles.quantityRow}>
            <Pressable
              style={styles.quantityButton}
              onPress={() => setQuantity((value) => Math.max(1, value - 1))}
            >
              <Text style={styles.quantityButtonText}>−</Text>
            </Pressable>

            <Text style={styles.quantityText}>{quantity}</Text>

            <Pressable
              style={styles.quantityButton}
              onPress={() =>
                setQuantity((value) =>
                  Math.min(Math.max(product.stock, 1), value + 1)
                )
              }
            >
              <Text style={styles.quantityButtonText}>+</Text>
            </Pressable>
          </View>

          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total Price</Text>
            <Text style={styles.totalPrice}>
              ৳{(product.price * quantity).toLocaleString("en-BD")}
            </Text>
          </View>

         <View style={styles.actionButtons}>
  <Pressable
    style={[
      styles.cartButton,
      product.stock < 1 && styles.disabledButton,
    ]}
    onPress={addToCart}
    disabled={product.stock < 1}
  >
    <Text style={styles.cartButtonText}>
      {product.stock < 1 ? "Out of Stock" : "🛒 Add to Cart"}
    </Text>
  </Pressable>

  <Pressable
    style={[
      styles.buyNowButton,
      product.stock < 1 && styles.disabledButton,
    ]}
    onPress={buyNow}
    disabled={product.stock < 1}
  >
    <Text style={styles.buyNowButtonText}>
      Buy Now | এখনই অর্ডার করুন
    </Text>
  </Pressable>
</View>

          <Text style={styles.footerText}>
            Inderjani Online Bazar | ইন্দারজানি অনলাইন বাজার
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    backgroundColor: "#F8FAFC",
  },
  header: {
    height: 58,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
  },
  headerButton: {
    width: 38,
    height: 38,
    alignItems: "center",
    justifyContent: "center",
  },
  headerIcon: {
    fontSize: 34,
    color: "#172B4D",
  },
  heartIcon: {
    fontSize: 27,
    color: "#E11D48",
  },
  headerTitle: {
    fontSize: 14,
    fontWeight: "800",
    color: "#172B4D",
  },
  imageBox: {
    height: 260,
    backgroundColor: "#E8F5EF",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  productEmoji: {
    fontSize: 105,
  },
  productImage: {
  width: "100%",
  height: "100%",
},
  stockBadge: {
    position: "absolute",
    bottom: 14,
    backgroundColor: "#D1FAE5",
    color: "#047857",
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    overflow: "hidden",
    fontWeight: "700",
  },
  outStockBadge: {
    position: "absolute",
    bottom: 14,
    backgroundColor: "#FEE2E2",
    color: "#B91C1C",
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    overflow: "hidden",
    fontWeight: "700",
  },
  content: {
    padding: 20,
  },
  category: {
    color: "#087F5B",
    fontSize: 12,
    fontWeight: "800",
    textTransform: "uppercase",
  },
  productName: {
    color: "#172B4D",
    fontSize: 24,
    fontWeight: "900",
    marginTop: 8,
  },
  banglaName: {
    color: "#64748B",
    fontSize: 16,
    marginTop: 5,
  },
  price: {
    color: "#087F5B",
    fontSize: 28,
    fontWeight: "900",
    marginTop: 14,
  },
  divider: {
    height: 1,
    backgroundColor: "#E2E8F0",
    marginVertical: 20,
  },
  sectionTitle: {
    color: "#172B4D",
    fontSize: 16,
    fontWeight: "800",
    marginBottom: 10,
  },
  description: {
    color: "#64748B",
    fontSize: 14,
    lineHeight: 23,
  },
  stockRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 20,
  },
  stockLabel: {
    color: "#64748B",
    fontSize: 14,
  },
  stockValue: {
    color: "#087F5B",
    fontSize: 14,
    fontWeight: "800",
  },
  quantityRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 20,
  },
  quantityButton: {
    width: 42,
    height: 42,
    backgroundColor: "#E8F5EF",
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  quantityButtonText: {
    color: "#087F5B",
    fontSize: 25,
    fontWeight: "800",
  },
  quantityText: {
    color: "#172B4D",
    fontSize: 20,
    fontWeight: "800",
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 24,
    marginBottom: 18,
  },
  totalLabel: {
    color: "#64748B",
    fontSize: 15,
    fontWeight: "700",
  },
  totalPrice: {
    color: "#087F5B",
    fontSize: 23,
    fontWeight: "900",
  },
  primaryButton: {
    backgroundColor: "#087F5B",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
  },
  actionButtons: {
  gap: 12,
  marginTop: 5,
},

cartButton: {
  backgroundColor: "#FFFFFF",
  borderWidth: 1.5,
  borderColor: "#087F5B",
  padding: 15,
  borderRadius: 12,
  alignItems: "center",
},

cartButtonText: {
  color: "#087F5B",
  fontSize: 15,
  fontWeight: "800",
},

buyNowButton: {
  backgroundColor: "#087F5B",
  padding: 16,
  borderRadius: 12,
  alignItems: "center",
},

buyNowButtonText: {
  color: "#FFFFFF",
  fontSize: 15,
  fontWeight: "800",
},
  primaryButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "800",
  },
  disabledButton: {
    backgroundColor: "#94A3B8",
  },
  loadingText: {
    color: "#64748B",
    marginTop: 12,
  },
  errorTitle: {
    color: "#B91C1C",
    fontSize: 22,
    fontWeight: "900",
    marginBottom: 12,
  },
  footerText: {
    color: "#94A3B8",
    fontSize: 11,
    textAlign: "center",
    marginTop: 25,
    marginBottom: 15,
  },
});
