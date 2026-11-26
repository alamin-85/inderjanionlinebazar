
import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  TextInput,
  ScrollView,
  Pressable,
  StyleSheet,
  Alert,
    Linking,
  ActivityIndicator,
  Platform,
} from "react-native";
import { useRouter,useLocalSearchParams  } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Location from "expo-location";
import {
  getProducts,
  type Product,
} from "../services/productService";

import { createOrder } from "../services/orderService";

const COLORS = {
  primary: "#087F5B",
  background: "#F5F7F6",
  white: "#FFFFFF",
  text: "#172B24",
  muted: "#718078",
  border: "#E3EAE6",
};

const paymentMethods = [
  {
    id: "cod",
    title: "Cash on Delivery",
    subtitle: "পণ্য হাতে পেয়ে টাকা দিন",
  },
  {
    id: "bkash",
    title: "bKash",
    subtitle: "Pay with bKash",
  },
  {
    id: "nagad",
    title: "Nagad",
    subtitle: "Pay with Nagad",
  },
  {
    id: "rocket",
    title: "Rocket",
    subtitle: "Pay with Rocket",
  },
];

function showMessage(title: string, message: string) {
  if (Platform.OS === "web") {
    window.alert(`${title}\n\n${message}`);
  } else {
    Alert.alert(title, message);
  }
}

export default function CheckoutScreen() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [locationLoading, setLocationLoading] = useState(false);
const [products, setProducts] = useState<Product[]>([]);
const [productsLoading, setProductsLoading] = useState(true);
const [submitting, setSubmitting] = useState(false);
const [coordinates, setCoordinates] = useState<{
  latitude: number;
  longitude: number;
} | null>(null);
  const [payment, setPayment] = useState("cod");
const params = useLocalSearchParams<{
  cartData?: string;
}>();

const checkoutCart = useMemo<Record<string, number>>(() => {
  try {
    const parsed = params.cartData
      ? JSON.parse(params.cartData)
      : {};

    return parsed && typeof parsed === "object" && !Array.isArray(parsed)
      ? parsed
      : {};
  } catch {
    return {};
  }
}, [params.cartData]);

  // Temporary demo order summary




const checkoutProducts = [
  { id: "1", name: "Fresh Red Apples", price: 220, emoji: "🍎" },
  { id: "2", name: "Fresh Milk", price: 90, emoji: "🥛" },
  { id: "3", name: "Fresh Vegetables", price: 120, emoji: "🥦" },
  { id: "4", name: "Premium Coffee", price: 350, emoji: "☕" },
  { id: "5", name: "Men's T-Shirt", price: 450, emoji: "👕" },
  { id: "6", name: "Smart Headphones", price: 850, emoji: "🎧" },
  { id: "7", name: "Face Cream", price: 280, emoji: "🧴" },
  { id: "8", name: "Kitchen Set", price: 650, emoji: "🍽️" },
  { id: "9", name: "Baby Toy", price: 320, emoji: "🧸" },
  { id: "10", name: "Notebook", price: 60, emoji: "📒" },
  { id: "11", name: "Cleaning Liquid", price: 180, emoji: "🧼" },
];

const orderItems = products
  .filter((product) => Number(checkoutCart[product.id]) > 0)
  .map((product) => ({
    ...product,
    quantity: Number(checkoutCart[product.id]),
  }));

const subtotal = orderItems.reduce(
  (sum, item) => sum + item.price * item.quantity,
  0
);

const deliveryCharge = orderItems.length > 0 ? 60 : 0;

const total = subtotal + deliveryCharge;

useEffect(() => {
  console.log("========== CHECKOUT DEBUG ==========");
  console.log("CART DATA:", params.cartData);
  console.log("CHECKOUT CART:", checkoutCart);
  console.log("PRODUCTS:", products);
  console.log("ORDER ITEMS:", orderItems);
  console.log("PRODUCTS LOADING:", productsLoading);
  console.log("SUBTOTAL:", subtotal);
  console.log("TOTAL:", total);
  console.log("====================================");
}, [params.cartData, checkoutCart, products, orderItems, productsLoading, subtotal, total]);


async function getCurrentLocation() {
  try {
    setLocationLoading(true);

    const permission =
      await Location.requestForegroundPermissionsAsync();

    if (permission.status !== "granted") {
      Alert.alert(
        "Location Permission",
        "GPS ব্যবহার করতে Location permission Allow করুন।"
      );
      return;
    }

    const position = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });

    const latitude = position.coords.latitude;
    const longitude = position.coords.longitude;

    setCoordinates({ latitude, longitude });

    // GPS থেকে coordinates পাওয়ার পর ঠিকানা লিখতে সুবিধা হবে।
    const googleMapsUrl =
      `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`;

    Alert.alert(
      "Location Captured!",
      `Latitude: ${latitude.toFixed(6)}\nLongitude: ${longitude.toFixed(6)}`,
      [
        { text: "OK" },
        {
          text: "View Map",
          onPress: () => {
            void Linking.openURL(googleMapsUrl);
          },
        },
      ]
    );
  } catch (error) {
    console.error("Location error:", error);

    Alert.alert(
      "Location Error",
      "বর্তমান Location নেওয়া যায়নি। GPS চালু করে আবার চেষ্টা করুন।"
    );
  } finally {
    setLocationLoading(false);
  }
}


 
const handlePlaceOrder = async () => {
    console.log("PLACE ORDER BUTTON CLICKED");

  Alert.alert("Button Working", "Place Order button কাজ করছে!");

  if (submitting) return;

  if (productsLoading) {
    Alert.alert("Please Wait", "পণ্য লোড হচ্ছে।");
    return;
  }

  if (orderItems.length === 0) {
    Alert.alert(
      "Empty Cart",
      "আপনার কার্ট খালি অথবা পণ্য পাওয়া যায়নি।"
    );
    return;
  }

  if (!name.trim() || !phone.trim() || !address.trim()) {
    Alert.alert(
      "Missing Information",
      "আপনার নাম, মোবাইল নম্বর এবং ঠিকানা পূরণ করুন।"
    );
    return;
  }

  if (!/^01[3-9]\d{8}$/.test(phone.trim())) {
    showMessage(
      "Invalid Phone",
      "সঠিক ১১ সংখ্যার বাংলাদেশি মোবাইল নম্বর দিন।"
    );
    return;
  }

  const unavailableProduct = orderItems.find(
    (item) => item.quantity > item.stock
  );

  if (unavailableProduct) {
    Alert.alert(
      "Stock Unavailable",
      `${unavailableProduct.name} এর পর্যাপ্ত Stock নেই।`
    );
    return;
  }

  const paymentMap = {
    cod: "Cash on Delivery",
    bkash: "bKash",
    nagad: "Nagad",
    rocket: "Rocket",
  } as const;

  setSubmitting(true);

  try {
    const result = await createOrder({
      customer: {
        name: name.trim(),
        phone: phone.trim(),
        address: address.trim(),
      },

      items: orderItems.map((item) => ({
        productId: item.id,
        quantity: item.quantity,
      })),

      paymentMethod: paymentMap[
        payment as keyof typeof paymentMap
      ],

      coordinates: coordinates,

    });

    // Order successful: clear cart
    try {
      await AsyncStorage.setItem(
        "@inderjani_cart",
        JSON.stringify({})
      );
    } catch (storageError) {
      console.error("Cart clear error:", storageError);
    }

  router.replace({
  pathname: "/order-success",
  params: {
    orderNumber: result.order?.orderNumber || "Confirmed",
    totalAmount: String(result.order?.totalAmount ?? total),
    paymentMethod:
      paymentMap[payment as keyof typeof paymentMap],
  },
});

  } catch (error) {
    console.error("Order placement error:", error);

    Alert.alert(
      "Order Failed",
      error instanceof Error
        ? error.message
        : "অর্ডার করা যায়নি। আবার চেষ্টা করুন।"
    );
  } finally {
    setSubmitting(false);
  }
};


  useEffect(() => {
  let isMounted = true;

  async function loadProducts() {
    try {
      setProductsLoading(true);

      const data = await getProducts();

      if (isMounted) {
        setProducts(data);
      }
    } catch (error) {
      console.error("Checkout products error:", error);

      if (isMounted) {
        Alert.alert(
          "Product Loading Error",
          "পণ্য লোড করা যায়নি। Internet connection পরীক্ষা করে আবার চেষ্টা করুন।"
        );
      }
    } finally {
      if (isMounted) {
        setProductsLoading(false);
      }
    }
  }

  loadProducts();

  return () => {
    isMounted = false;
  };
}, []);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.header}>
        <Pressable onPress={() => router.back()}>
          <Text style={styles.back}>‹ Back</Text>
        </Pressable>
        <Text style={styles.headerTitle}>Checkout</Text>
        <Text style={styles.subtitle}>অর্ডার সম্পন্ন করুন</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Delivery Information</Text>
        <Text style={styles.bangla}>ডেলিভারি তথ্য</Text>

        <Text style={styles.label}>Full Name / সম্পূর্ণ নাম</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter your name"
          value={name}
          onChangeText={setName}
        />

        <Text style={styles.label}>Phone Number / মোবাইল নম্বর</Text>
        <TextInput
          style={styles.input}
          placeholder="01XXXXXXXXX"
          keyboardType="phone-pad"
          value={phone}
          onChangeText={setPhone}
          maxLength={11}
        />

<Pressable
  style={styles.locationButton}
  onPress={getCurrentLocation}
  disabled={locationLoading}
>
  {locationLoading ? (
    <ActivityIndicator color="#FFFFFF" />
  ) : (
    <Text style={styles.locationButtonText}>
      📍 Use My Current Location | বর্তমান লোকেশন নিন
    </Text>
  )}
</Pressable>

{coordinates && (
  <View style={styles.locationInfo}>
    <Text style={styles.locationInfoText}>
      ✓ GPS Location captured
    </Text>

    <Text style={styles.coordinateText}>
      {coordinates.latitude.toFixed(6)},{" "}
      {coordinates.longitude.toFixed(6)}
    </Text>

    <Pressable
      onPress={() =>
        Linking.openURL(
          `https://www.google.com/maps/search/?api=1&query=${coordinates.latitude},${coordinates.longitude}`
        )
      }
    >
      <Text style={styles.mapLink}>
        View Location on Google Maps ↗
      </Text>
    </Pressable>
  </View>
)}

        <Text style={styles.label}>Delivery Address / ঠিকানা</Text>
        <TextInput
          style={[styles.input, styles.addressInput]}
          placeholder="House, Road, Area, District"
          value={address}
          onChangeText={setAddress}
          multiline
        />
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Payment Method</Text>
        <Text style={styles.bangla}>পেমেন্ট পদ্ধতি নির্বাচন করুন</Text>

        {paymentMethods.map((method) => (
          <Pressable
            key={method.id}
            onPress={() => setPayment(method.id)}
            style={[
              styles.paymentOption,
              payment === method.id && styles.selectedPayment,
            ]}
          >
            <View style={styles.radio}>
              {payment === method.id && <View style={styles.radioInner} />}
            </View>
            <View style={styles.paymentText}>
              <Text style={styles.paymentTitle}>{method.title}</Text>
              <Text style={styles.paymentSubtitle}>{method.subtitle}</Text>
            </View>
          </Pressable>
        ))}
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Order Summary</Text>
        <Text style={styles.bangla}>অর্ডারের বিবরণ</Text>
        {orderItems.length === 0 ? (
  <Text style={styles.bangla}>
    আপনার কার্ট খালি। আগে পণ্য যোগ করুন।
  </Text>
) : (
  orderItems.map((item) => (
    <View key={item.id} style={styles.summaryRow}>
      <Text style={styles.summaryLabel}>
        {item.emoji} {item.name} × {item.quantity}
      </Text>
      <Text style={styles.summaryValue}>
        ৳{item.price * item.quantity}
      </Text>
    </View>
  ))
)}

        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Subtotal</Text>
          <Text style={styles.summaryValue}>৳{subtotal}</Text>
        </View>

        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Delivery Charge</Text>
          <Text style={styles.summaryValue}>৳{deliveryCharge}</Text>
        </View>

        <View style={styles.divider} />

        <View style={styles.summaryRow}>
          <Text style={styles.totalLabel}>Total Amount</Text>
          <Text style={styles.totalValue}>৳{total}</Text>
        </View>
      </View>

    
<Pressable
  style={[
    styles.orderButton,
    submitting && { opacity: 0.6 },
  ]}
  onPress={handlePlaceOrder}
  disabled={submitting}
>
  <Text style={styles.orderButtonText}>
    {submitting
      ? "Placing Order..."
      : productsLoading
      ? "Loading Products... (Tap to Check)"
      : `Place Order · ৳${total}`}
  </Text>
</Pressable>


      <Text style={styles.footer}>
        Grow better. Farm smarter. · Inderjani Online Bazar
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    padding: 18,
    paddingBottom: 40,
  },
  header: {
    marginBottom: 20,
  },
  back: {
    color: COLORS.primary,
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 16,
  },
  headerTitle: {
    fontSize: 27,
    fontWeight: "800",
    color: COLORS.text,
  },
  subtitle: {
    color: COLORS.muted,
    fontSize: 14,
    marginTop: 5,
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 18,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: COLORS.text,
  },
  bangla: {
    color: COLORS.muted,
    fontSize: 13,
    marginTop: 4,
    marginBottom: 16,
  },
  label: {
    fontSize: 13,
    fontWeight: "600",
    color: COLORS.text,
    marginBottom: 8,
    marginTop: 10,
  },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingHorizontal: 13,
    paddingVertical: 13,
    fontSize: 14,
    color: COLORS.text,
    backgroundColor: "#FAFCFB",
  },
  addressInput: {
    minHeight: 85,
    textAlignVertical: "top",
  },
  paymentOption: {
    flexDirection: "row",
    alignItems: "center",
    padding: 13,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    marginBottom: 10,
  },
  selectedPayment: {
    borderColor: COLORS.primary,
    backgroundColor: "#F0FAF5",
  },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.primary,
  },
  paymentText: {
    marginLeft: 12,
  },
  paymentTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: COLORS.text,
  },
  paymentSubtitle: {
    fontSize: 12,
    color: COLORS.muted,
    marginTop: 3,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginVertical: 8,
  },
  summaryLabel: {
    color: COLORS.muted,
    fontSize: 14,
  },
  summaryValue: {
    color: COLORS.text,
    fontWeight: "600",
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 10,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: "700",
    color: COLORS.text,
  },
  totalValue: {
    fontSize: 19,
    fontWeight: "800",
    color: COLORS.primary,
  },
  orderButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 13,
    padding: 17,
    alignItems: "center",
    marginTop: 4,
  },
  orderButtonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: "800",
  },
  footer: {
    textAlign: "center",
    color: COLORS.muted,
    fontSize: 11,
    marginTop: 20,
  },

locationButton: {
  backgroundColor: "#087F5B",
  padding: 15,
  borderRadius: 12,
  alignItems: "center",
  marginBottom: 14,
},
locationButtonText: {
  color: "#FFFFFF",
  fontSize: 14,
  fontWeight: "800",
  textAlign: "center",
},
locationInfo: {
  backgroundColor: "#E8F5EF",
  borderRadius: 12,
  padding: 14,
  marginBottom: 18,
},
locationInfoText: {
  color: "#087F5B",
  fontWeight: "800",
  marginBottom: 6,
},
coordinateText: {
  color: "#334155",
  fontSize: 12,
  marginBottom: 8,
},
mapLink: {
  color: "#087F5B",
  fontWeight: "800",
  textDecorationLine: "underline",
},

});
