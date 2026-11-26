
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect, useRouter } from "expo-router";
import { getProducts, type Product } from "@/services/productService";

const CART_KEY = "@inderjani_cart";

export default function CartScreen() {
  const router = useRouter();

  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      let active = true;

      async function loadCart() {
        try {
          setLoading(true);

          const [savedCart, productData] = await Promise.all([
            AsyncStorage.getItem(CART_KEY),
            getProducts(),
          ]);

          const parsedCart = savedCart ? JSON.parse(savedCart) : {};

          if (active) {
            setCart(
              parsedCart &&
                typeof parsedCart === "object" &&
                !Array.isArray(parsedCart)
                ? parsedCart
                : {}
            );
            setProducts(productData);
          }
        } catch (error) {
          console.error("Cart loading error:", error);
          if (active) {
            Alert.alert("Error", "Cart লোড করা যায়নি। আবার চেষ্টা করুন।");
          }
        } finally {
          if (active) setLoading(false);
        }
      }

      loadCart();

      return () => {
        active = false;
      };
    }, [])
  );

  const cartItems = products
    .filter((product) => Number(cart[product.id]) > 0)
    .map((product) => ({
      ...product,
      quantity: Number(cart[product.id]),
    }));

  const subtotal = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const deliveryCharge = cartItems.length > 0 ? 60 : 0;
  const total = subtotal + deliveryCharge;

  async function saveCart(updatedCart: Record<string, number>) {
    try {
      await AsyncStorage.setItem(CART_KEY, JSON.stringify(updatedCart));
      setCart(updatedCart);
    } catch (error) {
      console.error("Cart update error:", error);
      Alert.alert("Error", "Cart আপডেট করা যায়নি।");
    }
  }

  function increaseQuantity(id: string) {
    const product = products.find((item) => item.id === id);
    if (!product) return;

    const currentQuantity = cart[id] || 0;

    if (currentQuantity >= product.stock) {
      Alert.alert("Stock Limit", "পর্যাপ্ত Stock নেই।");
      return;
    }

    void saveCart({
      ...cart,
      [id]: currentQuantity + 1,
    });
  }

  function decreaseQuantity(id: string) {
    const currentQuantity = cart[id] || 0;
    const updatedCart = { ...cart };

    if (currentQuantity <= 1) {
      delete updatedCart[id];
    } else {
      updatedCart[id] = currentQuantity - 1;
    }

    void saveCart(updatedCart);
  }

  function removeProduct(id: string) {
    Alert.alert(
      "Remove Product",
      "আপনি কি এই পণ্যটি Cart থেকে সরাতে চান?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Remove",
          style: "destructive",
          onPress: () => {
            const updatedCart = { ...cart };
            delete updatedCart[id];
            void saveCart(updatedCart);
          },
        },
      ]
    );
  }

  function proceedToCheckout() {
    if (cartItems.length === 0) {
      Alert.alert("Empty Cart", "আগে Cart-এ পণ্য যোগ করুন।");
      return;
    }

    router.push({
      pathname: "/checkout",
      params: {
        cartData: JSON.stringify(cart),
      },
    });
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#087F5B" />
        <Text style={styles.muted}>Cart লোড হচ্ছে...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>My Cart | আমার কার্ট</Text>
        <Text style={styles.subtitle}>
          {cartItems.length} টি পণ্য
        </Text>
      </View>

      {cartItems.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>🛒</Text>
          <Text style={styles.emptyTitle}>Your Cart is Empty!</Text>
          <Text style={styles.muted}>
            আপনার Cart-এ এখনো কোনো পণ্য নেই।
          </Text>

          <Pressable
            style={styles.shopButton}
            onPress={() => router.replace("/(tabs)")}
          >
            <Text style={styles.shopButtonText}>
              Continue Shopping | কেনাকাটা করুন
            </Text>
          </Pressable>
        </View>
      ) : (
        <>
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.list}
          >
            {cartItems.map((item) => (
              <View key={item.id} style={styles.productCard}>
                <View style={styles.imageBox}>
                  {item.image ? (
                    <Image
                      source={{ uri: item.image }}
                      style={styles.productImage}
                      resizeMode="contain"
                    />
                  ) : (
                    <Text style={styles.emoji}>
                      {item.emoji || "🛍️"}
                    </Text>
                  )}
                </View>

                <View style={styles.productInfo}>
                  <Text style={styles.productName} numberOfLines={2}>
                    {item.name}
                  </Text>

                  {!!item.bn && (
                    <Text style={styles.banglaName} numberOfLines={1}>
                      {item.bn}
                    </Text>
                  )}

                  <Text style={styles.price}>
                    ৳{item.price.toLocaleString("en-BD")}
                  </Text>

                  <View style={styles.bottomRow}>
                    <View style={styles.quantityControl}>
                      <Pressable
                        style={styles.quantityButton}
                        onPress={() => decreaseQuantity(item.id)}
                      >
                        <Text style={styles.quantityButtonText}>−</Text>
                      </Pressable>

                      <Text style={styles.quantity}>
                        {item.quantity}
                      </Text>

                      <Pressable
                        style={styles.quantityButton}
                        onPress={() => increaseQuantity(item.id)}
                      >
                        <Text style={styles.quantityButtonText}>+</Text>
                      </Pressable>
                    </View>

                    <Pressable onPress={() => removeProduct(item.id)}>
                      <Text style={styles.removeText}>Remove</Text>
                    </Pressable>
                  </View>

                  <Text style={styles.itemTotal}>
                    Total: ৳
                    {(item.price * item.quantity).toLocaleString("en-BD")}
                  </Text>
                </View>
              </View>
            ))}

            <View style={styles.summaryCard}>
              <Text style={styles.summaryTitle}>
                Order Summary | অর্ডারের হিসাব
              </Text>

              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Subtotal</Text>
                <Text style={styles.summaryValue}>৳{subtotal}</Text>
              </View>

              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Delivery Charge</Text>
                <Text style={styles.summaryValue}>
                  ৳{deliveryCharge}
                </Text>
              </View>

              <View style={styles.divider} />

              <View style={styles.summaryRow}>
                <Text style={styles.totalLabel}>Total Amount</Text>
                <Text style={styles.totalPrice}>৳{total}</Text>
              </View>
            </View>
          </ScrollView>

          <View style={styles.footer}>
            <View>
              <Text style={styles.footerLabel}>Total Amount</Text>
              <Text style={styles.footerPrice}>৳{total}</Text>
            </View>

            <Pressable
              style={styles.checkoutButton}
              onPress={proceedToCheckout}
            >
              <Text style={styles.checkoutButtonText}>
                Checkout →
              </Text>
            </Pressable>
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F7F6",
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F5F7F6",
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#E3EAE6",
  },
  title: {
    fontSize: 22,
    fontWeight: "900",
    color: "#172B24",
  },
  subtitle: {
    fontSize: 13,
    color: "#718078",
    marginTop: 5,
  },
  list: {
    padding: 16,
    paddingBottom: 25,
  },
  productCard: {
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    borderRadius: 15,
    padding: 12,
    marginBottom: 13,
    borderWidth: 1,
    borderColor: "#E3EAE6",
  },
  imageBox: {
    width: 105,
    height: 115,
    borderRadius: 11,
    backgroundColor: "#E8F5EF",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  productImage: {
    width: "100%",
    height: "100%",
  },
  emoji: {
    fontSize: 43,
  },
  productInfo: {
    flex: 1,
    marginLeft: 13,
  },
  productName: {
    color: "#172B24",
    fontSize: 14,
    fontWeight: "800",
  },
  banglaName: {
    color: "#718078",
    fontSize: 12,
    marginTop: 3,
  },
  price: {
    color: "#087F5B",
    fontSize: 16,
    fontWeight: "900",
    marginTop: 7,
  },
  bottomRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 9,
  },
  quantityControl: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  quantityButton: {
    width: 29,
    height: 29,
    borderRadius: 8,
    backgroundColor: "#E8F5EF",
    alignItems: "center",
    justifyContent: "center",
  },
  quantityButtonText: {
    color: "#087F5B",
    fontSize: 20,
    fontWeight: "800",
  },
  quantity: {
    color: "#172B24",
    fontSize: 15,
    fontWeight: "800",
  },
  removeText: {
    color: "#DC2626",
    fontSize: 12,
    fontWeight: "700",
  },
  itemTotal: {
    color: "#64748B",
    fontSize: 12,
    fontWeight: "700",
    marginTop: 7,
  },
  summaryCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 15,
    padding: 17,
    marginTop: 5,
    borderWidth: 1,
    borderColor: "#E3EAE6",
  },
  summaryTitle: {
    color: "#172B24",
    fontSize: 16,
    fontWeight: "800",
    marginBottom: 13,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginVertical: 7,
  },
  summaryLabel: {
    color: "#718078",
    fontSize: 14,
  },
  summaryValue: {
    color: "#172B24",
    fontWeight: "700",
  },
  divider: {
    height: 1,
    backgroundColor: "#E3EAE6",
    marginVertical: 9,
  },
  totalLabel: {
    color: "#172B24",
    fontSize: 15,
    fontWeight: "800",
  },
  totalPrice: {
    color: "#087F5B",
    fontSize: 19,
    fontWeight: "900",
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderTopColor: "#E3EAE6",
  },
  footerLabel: {
    color: "#718078",
    fontSize: 12,
  },
  footerPrice: {
    color: "#087F5B",
    fontSize: 21,
    fontWeight: "900",
  },
  checkoutButton: {
    backgroundColor: "#087F5B",
    paddingHorizontal: 25,
    paddingVertical: 15,
    borderRadius: 12,
  },
  checkoutButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "800",
  },
  emptyContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 25,
  },
  emptyIcon: {
    fontSize: 75,
    marginBottom: 15,
  },
  emptyTitle: {
    color: "#172B24",
    fontSize: 21,
    fontWeight: "900",
    marginBottom: 8,
  },
  muted: {
    color: "#718078",
    fontSize: 14,
    marginTop: 10,
    textAlign: "center",
  },
  shopButton: {
    backgroundColor: "#087F5B",
    padding: 15,
    borderRadius: 12,
    marginTop: 22,
  },
  shopButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "800",
  },
});
