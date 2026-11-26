
import React from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ScrollView,
  StatusBar,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";

const COLORS = {
  primary: "#087F5B",
  background: "#F5F7F6",
  white: "#FFFFFF",
  text: "#172B24",
  muted: "#718078",
  border: "#E3EAE6",
};

export default function OrderSuccessScreen() {
  const router = useRouter();

  const params = useLocalSearchParams<{
    orderNumber?: string;
    totalAmount?: string;
    paymentMethod?: string;
  }>();

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >
  

      <View style={styles.successIcon}>
        <Text style={styles.checkmark}>✓</Text>
      </View>

      <Text style={styles.title}>Order Placed!</Text>
      <Text style={styles.titleBn}>আপনার অর্ডার সফল হয়েছে</Text>

      <Text style={styles.description}>
        Thank you for shopping with Inderjani Online Bazar.
        আপনার অর্ডারটি আমরা গ্রহণ করেছি।
      </Text>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Order Information</Text>
        <Text style={styles.cardSubtitle}>অর্ডারের তথ্য</Text>

        <View style={styles.divider} />

        <View style={styles.infoRow}>
          <Text style={styles.label}>Order Number</Text>
          <Text style={styles.value}>
            {params.orderNumber || "Not available"}
          </Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.label}>Total Amount</Text>
          <Text style={styles.amount}>
            ৳{params.totalAmount || "0"}
          </Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.label}>Payment Method</Text>
          <Text style={styles.value}>
            {params.paymentMethod || "Cash on Delivery"}
          </Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.label}>Order Status</Text>
          <View style={styles.statusBadge}>
            <Text style={styles.statusText}>Pending</Text>
          </View>
        </View>
      </View>

      <View style={styles.noteCard}>
        <Text style={styles.noteTitle}>What's Next?</Text>
        <Text style={styles.noteText}>
          আমাদের টিম আপনার অর্ডারটি যাচাই করে ডেলিভারির
          জন্য প্রস্তুত করবে। ধন্যবাদ!
        </Text>
      </View>

      <Pressable
        style={styles.button}
        onPress={() => router.replace("/(tabs)")}
      >
        <Text style={styles.buttonText}>
          Continue Shopping →
        </Text>
      </Pressable>

      <Text style={styles.footer}>
        Grow better. Farm smarter.{"\n"}
        Inderjani Online Bazar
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
    flexGrow: 1,
    padding: 22,
    justifyContent: "center",
  },
  successIcon: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: "#DDF5E9",
    alignSelf: "center",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
  },
  checkmark: {
    fontSize: 48,
    color: COLORS.primary,
    fontWeight: "800",
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    color: COLORS.text,
    textAlign: "center",
  },
  titleBn: {
    fontSize: 17,
    fontWeight: "700",
    color: COLORS.primary,
    textAlign: "center",
    marginTop: 6,
  },
  description: {
    fontSize: 14,
    color: COLORS.muted,
    textAlign: "center",
    lineHeight: 22,
    marginTop: 12,
    marginBottom: 25,
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: COLORS.text,
  },
  cardSubtitle: {
    color: COLORS.muted,
    fontSize: 13,
    marginTop: 4,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 16,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginVertical: 11,
    gap: 10,
  },
  label: {
    color: COLORS.muted,
    fontSize: 13,
    flex: 1,
  },
  value: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: "700",
    textAlign: "right",
    flex: 1,
  },
  amount: {
    color: COLORS.primary,
    fontSize: 18,
    fontWeight: "800",
  },
  statusBadge: {
    backgroundColor: "#FFF4D6",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  statusText: {
    color: "#946200",
    fontSize: 12,
    fontWeight: "800",
  },
  noteCard: {
    backgroundColor: "#E8F5EF",
    borderRadius: 14,
    padding: 16,
    marginTop: 18,
  },
  noteTitle: {
    color: COLORS.primary,
    fontSize: 15,
    fontWeight: "800",
    marginBottom: 7,
  },
  noteText: {
    color: COLORS.text,
    fontSize: 13,
    lineHeight: 21,
  },
  button: {
    backgroundColor: COLORS.primary,
    borderRadius: 13,
    padding: 17,
    alignItems: "center",
    marginTop: 22,
  },
  buttonText: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: "800",
  },
  footer: {
    textAlign: "center",
    color: COLORS.muted,
    fontSize: 11,
    lineHeight: 18,
    marginTop: 22,
  },
});
