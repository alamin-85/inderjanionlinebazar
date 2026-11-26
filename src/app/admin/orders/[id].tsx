
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";

import {
  getAdminOrderDetails,
  updateOrderStatus,
  updatePaymentStatus,
  type AdminOrder,
} from "@/services/adminService";

const COLORS = {
  background: "#F4F7F5",
  card: "#FFFFFF",
  primary: "#16834A",
  dark: "#173B2B",
  text: "#24352B",
  muted: "#77857C",
  border: "#E5ECE7",
  danger: "#DC4444",
  lightGreen: "#E8F5EC",
};

const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
] as const;

const PAYMENT_STATUSES = [
  "unpaid",
  "paid",
  "failed",
  "refunded",
] as const;

type OrderStatus = (typeof ORDER_STATUSES)[number];
type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

const formatMoney = (amount: number) =>
  `৳${Number(amount || 0).toLocaleString("en-BD")}`;

const formatDate = (date: string) => {
  if (!date) return "N/A";

  return new Date(date).toLocaleString("en-BD", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

function InfoRow({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value || "N/A"}</Text>
    </View>
  );
}

function StatusSelector({
  title,
  current,
  options,
  onSelect,
  disabled,
}: {
  title: string;
  current: string;
  options: readonly string[];
  onSelect: (value: string) => void;
  disabled: boolean;
}) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>

      <View style={styles.statusOptions}>
        {options.map((status) => {
          const active = current === status;

          return (
            <Pressable
              key={status}
              disabled={disabled || active}
              onPress={() => onSelect(status)}
              style={[
                styles.statusChip,
                active && styles.activeChip,
                disabled && styles.disabledChip,
              ]}
            >
              <Text
                style={[
                  styles.statusChipText,
                  active && styles.activeChipText,
                ]}
              >
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export default function AdminOrderDetailsScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();

  const [order, setOrder] = useState<AdminOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadOrder = useCallback(async () => {
    if (!id || Array.isArray(id)) {
      setError("Invalid order ID.");
      setLoading(false);
      return;
    }

    try {
      setError("");

      const result = await getAdminOrderDetails(id);
      setOrder(result);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load order details."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [id]);

  useEffect(() => {
    loadOrder();
  }, [loadOrder]);

  const handleRefresh = () => {
    setRefreshing(true);
    loadOrder();
  };

  const handleOrderStatus = async (status: string) => {
    if (!order) return;

    setUpdating(true);
    setMessage("");

    try {
      const updated = await updateOrderStatus(
        order._id,
        status as OrderStatus
      );

      setOrder(updated);
      setMessage("Order status updated successfully!");
    } catch (err) {
      setMessage(
        err instanceof Error ? err.message : "Update failed."
      );
    } finally {
      setUpdating(false);
    }
  };

  const handlePaymentStatus = async (status: string) => {
    if (!order) return;

    setUpdating(true);
    setMessage("");

    try {
      const updated = await updatePaymentStatus(
        order._id,
        status as PaymentStatus
      );

      setOrder(updated);
      setMessage("Payment status updated successfully!");
    } catch (err) {
      setMessage(
        err instanceof Error ? err.message : "Update failed."
      );
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>
          Loading order details...
        </Text>
      </View>
    );
  }

  if (error || !order) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorTitle}>
          Unable to Load Order
        </Text>

        <Text style={styles.errorText}>
          {error || "Order not found."}
        </Text>

        <Pressable
          style={styles.primaryButton}
          onPress={loadOrder}
        >
          <Text style={styles.primaryButtonText}>Try Again</Text>
        </Pressable>

        <Pressable
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Text style={styles.backButtonText}>Go Back</Text>
        </Pressable>
      </View>
    );
  }

  const subtotal = order.items.reduce(
    (sum, item) =>
      sum + Number(item.subtotal || item.price * item.quantity),
    0
  );

  const deliveryCharge = Number(order.deliveryCharge || 0);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Pressable
          onPress={() => router.back()}
          style={styles.headerBack}
        >
          <Text style={styles.headerBackText}>‹</Text>
        </Pressable>

        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>Order Details</Text>
          <Text style={styles.headerSubtitle}>
            Manage customer order
          </Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={COLORS.primary}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.orderBanner}>
          <View>
            <Text style={styles.bannerLabel}>ORDER NUMBER</Text>
            <Text style={styles.orderNumber}>
              {order.orderNumber}
            </Text>
          </View>

          <View style={styles.bannerIcon}>
            <Text style={styles.bannerIconText}>📦</Text>
          </View>

          <Text style={styles.bannerDate}>
            {formatDate(order.createdAt)}
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>
            Customer Information
          </Text>

          <InfoRow label="Full Name" value={order.customer?.name} />
          <InfoRow label="Phone Number" value={order.customer?.phone} />
          <InfoRow label="Delivery Address" value={order.customer?.address} />
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>
            Ordered Products ({order.items.length})
          </Text>

          {order.items.map((item, index) => (
            <View key={`${item.productId}-${index}`} style={styles.productRow}>
              <View style={styles.productInfo}>
                <Text style={styles.productName}>
                  {item.name}
                </Text>

                {!!item.banglaName && (
                  <Text style={styles.productBangla}>
                    {item.banglaName}
                  </Text>
                )}

                <Text style={styles.productQuantity}>
                  {formatMoney(item.price)} × {item.quantity}
                </Text>
              </View>

              <Text style={styles.productSubtotal}>
                {formatMoney(item.subtotal)}
              </Text>
            </View>
          ))}
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>
            Payment Information
          </Text>

          <InfoRow
            label="Payment Method"
            value={order.paymentMethod}
          />

          <InfoRow
            label="Payment Status"
            value={order.paymentStatus}
          />

          <InfoRow
            label="Order Status"
            value={order.orderStatus}
          />
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>
            Order Summary
          </Text>

          <InfoRow label="Subtotal" value={formatMoney(subtotal)} />

          <InfoRow
            label="Delivery Charge"
            value={formatMoney(deliveryCharge)}
          />

          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total Amount</Text>
            <Text style={styles.totalAmount}>
              {formatMoney(order.totalAmount)}
            </Text>
          </View>
        </View>

        {(!!order.deliveryNote || !!order.coordinates) && (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>
              Delivery Information
            </Text>

            {!!order.deliveryNote && (
              <InfoRow
                label="Delivery Note"
                value={order.deliveryNote}
              />
            )}

            {!!order.coordinates && (
              <InfoRow
                label="GPS Coordinates"
                value={`${order.coordinates.latitude}, ${order.coordinates.longitude}`}
              />
            )}
          </View>
        )}

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>
            Manage Order
          </Text>

          {updating && (
            <View style={styles.updatingRow}>
              <ActivityIndicator color={COLORS.primary} />
              <Text style={styles.loadingText}>
                Updating order...
              </Text>
            </View>
          )}

          {!!message && (
            <Text style={styles.message}>{message}</Text>
          )}

          <StatusSelector
            title="Update Order Status"
            current={order.orderStatus}
            options={ORDER_STATUSES}
            onSelect={handleOrderStatus}
            disabled={updating}
          />

          <StatusSelector
            title="Update Payment Status"
            current={order.paymentStatus}
            options={PAYMENT_STATUSES}
            onSelect={handlePaymentStatus}
            disabled={updating}
          />
        </View>

        <Text style={styles.footerText}>
          Inderjani Online Bazar • Admin Panel
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  center: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.card,
    paddingHorizontal: 20,
    paddingTop: 52,
    paddingBottom: 18,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  headerBack: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: COLORS.lightGreen,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  headerBackText: {
    color: COLORS.primary,
    fontSize: 32,
    lineHeight: 36,
  },
  headerContent: {
    flex: 1,
  },
  headerTitle: {
    color: COLORS.dark,
    fontSize: 21,
    fontWeight: "800",
  },
  headerSubtitle: {
    color: COLORS.muted,
    fontSize: 12,
    marginTop: 3,
  },
  content: {
    padding: 16,
    paddingBottom: 40,
  },
  orderBanner: {
    backgroundColor: COLORS.dark,
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
  },
  bannerLabel: {
    color: "#B7D9C4",
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.3,
  },
  orderNumber: {
    color: "#FFFFFF",
    fontSize: 22,
    fontWeight: "800",
    marginTop: 7,
  },
  bannerIcon: {
    position: "absolute",
    right: 20,
    top: 20,
    width: 48,
    height: 48,
    borderRadius: 15,
    backgroundColor: "#315844",
    justifyContent: "center",
    alignItems: "center",
  },
  bannerIconText: {
    fontSize: 24,
  },
  bannerDate: {
    color: "#D0E4D7",
    fontSize: 12,
    marginTop: 16,
  },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 18,
    padding: 18,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  section: {
    marginTop: 16,
  },
  sectionTitle: {
    color: COLORS.dark,
    fontSize: 16,
    fontWeight: "800",
    marginBottom: 16,
  },
  infoRow: {
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  infoLabel: {
    color: COLORS.muted,
    fontSize: 12,
    marginBottom: 5,
  },
  infoValue: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: "600",
    lineHeight: 21,
  },
  productRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  productInfo: {
    flex: 1,
    paddingRight: 12,
  },
  productName: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: "700",
  },
  productBangla: {
    color: COLORS.muted,
    fontSize: 12,
    marginTop: 3,
  },
  productQuantity: {
    color: COLORS.muted,
    fontSize: 12,
    marginTop: 7,
  },
  productSubtotal: {
    color: COLORS.primary,
    fontSize: 14,
    fontWeight: "800",
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 18,
  },
  totalLabel: {
    color: COLORS.dark,
    fontSize: 15,
    fontWeight: "800",
  },
  totalAmount: {
    color: COLORS.primary,
    fontSize: 21,
    fontWeight: "900",
  },
  statusOptions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  statusChip: {
    paddingHorizontal: 13,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: "#F1F4F2",
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  activeChip: {
    backgroundColor: COLORS.lightGreen,
    borderColor: COLORS.primary,
  },
  disabledChip: {
    opacity: 0.5,
  },
  statusChipText: {
    color: COLORS.muted,
    fontSize: 12,
    fontWeight: "700",
    textTransform: "capitalize",
  },
  activeChipText: {
    color: COLORS.primary,
  },
  updatingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 12,
  },
  loadingText: {
    color: COLORS.muted,
    fontSize: 13,
    marginTop: 10,
  },
  message: {
    color: COLORS.primary,
    backgroundColor: COLORS.lightGreen,
    padding: 12,
    borderRadius: 10,
    fontSize: 12,
    fontWeight: "700",
    marginBottom: 12,
  },
  errorTitle: {
    color: COLORS.dark,
    fontSize: 20,
    fontWeight: "800",
    marginBottom: 10,
  },
  errorText: {
    color: COLORS.danger,
    fontSize: 14,
    textAlign: "center",
    marginBottom: 20,
  },
  primaryButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 24,
    paddingVertical: 13,
    borderRadius: 12,
  },
  primaryButtonText: {
    color: "#FFFFFF",
    fontWeight: "800",
  },
  backButton: {
    padding: 14,
    marginTop: 8,
  },
  backButtonText: {
    color: COLORS.primary,
    fontWeight: "700",
  },
  footerText: {
    textAlign: "center",
    color: COLORS.muted,
    fontSize: 11,
    marginTop: 10,
    marginBottom: 20,
  },
});
