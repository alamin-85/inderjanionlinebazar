
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useRouter } from "expo-router";

import {
  getAdminDashboardData,
  updateOrderStatus,
  updatePaymentStatus,
  type AdminProfile,
  type AdminStatistics,
  type AdminOrder,
} from "@/services/adminService";

const COLORS = {
  background: "#F5F7FB",
  surface: "#FFFFFF",
  primary: "#176B45",
  primaryLight: "#E6F4EC",
  text: "#172B22",
  muted: "#7A8981",
  border: "#E8EDE9",
  orange: "#F59E0B",
  orangeLight: "#FFF5DF",
  blue: "#3978D5",
  blueLight: "#EAF2FF",
  red: "#DC5252",
  redLight: "#FFF0F0",
};

function formatMoney(amount: number) {
  return `৳${(amount || 0).toLocaleString("en-BD")}`;
}

function formatDate(date: string) {
  if (!date) return "Date unavailable";

  return new Date(date).toLocaleDateString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function StatCard({
  title,
  value,
  icon,
  color,
  background,
}: {
  title: string;
  value: string | number;
  icon: string;
  color: string;
  background: string;
}) {
  return (
    <View style={styles.statCard}>
      <View style={[styles.statIcon, { backgroundColor: background }]}>
        <Text style={{ fontSize: 22 }}>{icon}</Text>
      </View>

      <Text style={styles.statTitle}>{title}</Text>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
    </View>
  );
}

export default function AdminDashboardScreen() {
  const router = useRouter();

  const [admin, setAdmin] = useState<AdminProfile | null>(null);
  const [statistics, setStatistics] =
    useState<AdminStatistics | null>(null);
  const [orders, setOrders] = useState<AdminOrder[]>([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);

const [actionMessage, setActionMessage] = useState("");

  const loadDashboard = useCallback(async () => {
    try {
      setError("");

      const data = await getAdminDashboardData();

      setAdmin(data.admin);
      setStatistics(data.statistics);
      setOrders(data.orders);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Dashboard data could not be loaded."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleRefresh = () => {
    setRefreshing(true);
    loadDashboard();
  };

  // Update Order Status
const handleOrderStatusUpdate = async (
  orderId: string,
  orderStatus:
    | "pending"
    | "confirmed"
    | "processing"
    | "shipped"
    | "delivered"
    | "cancelled"
) => {
  try {
    setUpdatingOrderId(orderId);
    setActionMessage("");

    await updateOrderStatus(orderId, orderStatus);

    await loadDashboard();

    setActionMessage("Order status updated successfully!");
  } catch (error) {
    setActionMessage(
      error instanceof Error
        ? error.message
        : "Failed to update order status."
    );
  } finally {
    setUpdatingOrderId(null);
  }
};

// Update Payment Status
const handlePaymentStatusUpdate = async (
  orderId: string,
  paymentStatus: "unpaid" | "paid" | "failed" | "refunded"
) => {
  try {
    setUpdatingOrderId(orderId);
    setActionMessage("");

    await updatePaymentStatus(orderId, paymentStatus);

    await loadDashboard();

    setActionMessage("Payment status updated successfully!");
  } catch (error) {
    setActionMessage(
      error instanceof Error
        ? error.message
        : "Failed to update payment status."
    );
  } finally {
    setUpdatingOrderId(null);
  }
};

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>
          Loading Admin Dashboard...
        </Text>
      </View>
    );
  }

  if (error) {
    const forbidden = error.toLowerCase().includes("permission");

    return (
      <View style={styles.center}>
        <Text style={styles.errorIcon}>
          {forbidden ? "🔒" : "⚠️"}
        </Text>

        <Text style={styles.errorTitle}>
          {forbidden ? "Access Denied" : "Something went wrong"}
        </Text>

        <Text style={styles.errorMessage}>{error}</Text>

        <Pressable style={styles.retryButton} onPress={loadDashboard}>
          <Text style={styles.retryText}>Try Again</Text>
        </Pressable>

        <Pressable
          style={styles.backButton}
          onPress={() => router.replace("/(tabs)")}
        >
          <Text style={styles.backText}>Back to Home</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[COLORS.primary]}
            tintColor={COLORS.primary}
          />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.headerLabel}>INDERJANI ONLINE BAZAR</Text>
            <Text style={styles.headerTitle}>Admin Dashboard</Text>
            <Text style={styles.headerSubtitle}>
              Welcome back, {admin?.name || "Admin"} 👋
            </Text>
          </View>

          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {admin?.name?.charAt(0)?.toUpperCase() || "A"}
            </Text>
          </View>
        </View>

        {/* Admin Profile */}
        <View style={styles.profileCard}>
          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>{admin?.name}</Text>
            <Text style={styles.profileEmail}>{admin?.email}</Text>
          </View>

          <View style={styles.roleBadge}>
            <Text style={styles.roleText}>
              {admin?.role?.replace("_", " ").toUpperCase()}
            </Text>
          </View>
        </View>

        {/* Statistics */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Business Overview</Text>
          <Text style={styles.liveText}>● LIVE DATA</Text>
        </View>

        <View style={styles.statsGrid}>
          <StatCard
            title="Total Orders"
            value={statistics?.totalOrders ?? 0}
            icon="📦"
            color={COLORS.primary}
            background={COLORS.primaryLight}
          />

          <StatCard
            title="Pending Orders"
            value={statistics?.pendingOrders ?? 0}
            icon="⏳"
            color={COLORS.orange}
            background={COLORS.orangeLight}
          />

          <StatCard
            title="Delivered"
            value={statistics?.deliveredOrders ?? 0}
            icon="✅"
            color={COLORS.blue}
            background={COLORS.blueLight}
          />

          <StatCard
            title="Cancelled"
            value={statistics?.cancelledOrders ?? 0}
            icon="❌"
            color={COLORS.red}
            background={COLORS.redLight}
          />
        </View>

        {/* Revenue */}
        <View style={styles.revenueCard}>
          <Text style={styles.revenueLabel}>TOTAL PAID REVENUE</Text>
          <Text style={styles.revenueAmount}>
            {formatMoney(statistics?.totalRevenue ?? 0)}
          </Text>

          <View style={styles.revenueFooter}>
            <Text style={styles.revenueFooterText}>
              Paid Orders: {statistics?.totalPaidOrders ?? 0}
            </Text>
            <Text style={styles.revenueFooterText}>
              Unpaid: {statistics?.unpaidOrders ?? 0}
            </Text>
          </View>
        </View>

        {/* Order Status */}
        <Text style={styles.sectionTitle}>Order Status Overview</Text>

        <View style={styles.statusCard}>
          {[
            {
              label: "Confirmed",
              value: statistics?.confirmedOrders ?? 0,
              color: COLORS.blue,
            },
            {
              label: "Processing",
              value: statistics?.processingOrders ?? 0,
              color: COLORS.orange,
            },
            {
              label: "Shipped",
              value: statistics?.shippedOrders ?? 0,
              color: "#8064C9",
            },
          ].map((item) => (
            <View style={styles.statusRow} key={item.label}>
              <View style={styles.statusLeft}>
                <View
                  style={[
                    styles.statusDot,
                    { backgroundColor: item.color },
                  ]}
                />
                <Text style={styles.statusLabel}>{item.label}</Text>
              </View>

              <Text style={styles.statusValue}>{item.value}</Text>
            </View>
          ))}
        </View>


{/* Add New Product Button */}
<Pressable
  style={styles.addProductButton}
  onPress={() => router.push("/admin/products/add")}
>
  <Text style={styles.addProductIcon}>＋</Text>

  <View style={{ flex: 1 }}>
    <Text style={styles.addProductTitle}>
      Add New Product
    </Text>
    <Text style={styles.addProductSubtitle}>
      নতুন পণ্য ও ছবি যোগ করুন
    </Text>
  </View>

  <Text style={styles.addProductArrow}>→</Text>
</Pressable>


        {/* Recent Orders */}
{actionMessage !== "" && (
  <View style={styles.actionMessage}>
    <Text style={styles.actionMessageText}>
      {actionMessage}
    </Text>
  </View>
)}

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recent Orders</Text>
          <Text style={styles.orderCount}>
            {orders.length} Orders
          </Text>
        </View>

        {orders.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyIcon}>🛍️</Text>
            <Text style={styles.emptyTitle}>No Orders Yet</Text>
            <Text style={styles.emptyText}>
              Customer orders will appear here.
            </Text>
          </View>
        ) : (
          orders.slice(0, 5).map((order) => (
            <View style={styles.orderCard} key={order._id}>
              <View style={styles.orderTop}>
                <Text style={styles.orderNumber}>
                  {order.orderNumber}
                </Text>

                <Text style={styles.orderAmount}>
                  {formatMoney(order.totalAmount)}
                </Text>
              </View>

              <Text style={styles.customerName}>
                {order.customer?.name || "Guest Customer"}
              </Text>

              <View style={styles.orderBottom}>
  <Text style={styles.orderDate}>
    {formatDate(order.createdAt)}
  </Text>

  <View style={styles.orderBadge}>
    <Text style={styles.orderBadgeText}>
      {order.orderStatus?.toUpperCase() || "UNKNOWN"}
    </Text>
  </View>
</View>

{/* Order Status Management */}
<View style={styles.managementSection}>
  <Text style={styles.managementTitle}>
    📦 Update Order Status
  </Text>

  <View style={styles.statusOptions}>
    {(
      [
        "pending",
        "confirmed",
        "processing",
        "shipped",
        "delivered",
        "cancelled",
      ] as const
    ).map((status) => {
      const active = order.orderStatus === status;

      return (
        <Pressable
          key={status}
          disabled={active || updatingOrderId === order._id}
          onPress={() =>
            handleOrderStatusUpdate(order._id, status)
          }
          style={[
            styles.statusOption,
            active && styles.activeStatusOption,
            updatingOrderId === order._id && { opacity: 0.5 },
          ]}
        >
          <Text
            style={[
              styles.statusOptionText,
              active && styles.activeStatusOptionText,
            ]}
          >
            {status.toUpperCase()}
          </Text>
        </Pressable>

      );
    })}
    
  </View>
  
</View>
 {/* View Order Details */}
  <Pressable
    style={styles.viewDetailsButton}
    onPress={() =>
      router.push({
        pathname: "/admin/orders/[id]",
        params: { id: order._id },
      })
    }
  >
    <Text style={styles.viewDetailsButtonText}>
      View Order Details →
    </Text>
  </Pressable>

  {/* Payment Status Management */}
  <View style={styles.managementSection}></View>


{/* Payment Status Management */}
<View style={styles.managementSection}>
  <Text style={styles.managementTitle}>
    💳 Update Payment Status
  </Text>

  <View style={styles.statusOptions}>
    {(
      ["unpaid", "paid", "failed", "refunded"] as const
    ).map((status) => {
      const active = order.paymentStatus === status;

      return (
        <Pressable
          key={status}
          disabled={active || updatingOrderId === order._id}
          onPress={() =>
            handlePaymentStatusUpdate(order._id, status)
          }
          style={[
            styles.statusOption,
            active && styles.activePaymentOption,
            updatingOrderId === order._id && { opacity: 0.5 },
          ]}
        >
          <Text
            style={[
              styles.statusOptionText,
              active && styles.activeStatusOptionText,
            ]}
          >
            {status.toUpperCase()}
          </Text>
        </Pressable>
      );
    })}
  </View>
</View>

{updatingOrderId === order._id && (
  <ActivityIndicator
    size="small"
    color={COLORS.primary}
    style={{ marginTop: 10 }}
  />
)}
            </View>
          ))
        )}

        {/* Footer */}
        <Pressable
          style={styles.homeButton}
          onPress={() => router.replace("/(tabs)")}
        >
          <Text style={styles.homeButtonText}>← Back to Home</Text>
        </Pressable>

        <Text style={styles.footerText}>
          Inderjani Online Bazar · Admin Panel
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
    justifyContent: "center",
    alignItems: "center",
    padding: 28,
    backgroundColor: COLORS.background,
  },
  loadingText: {
    marginTop: 14,
    color: COLORS.muted,
    fontSize: 14,
  },
  errorIcon: {
    fontSize: 48,
    marginBottom: 14,
  },
  errorTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: COLORS.text,
  },
  errorMessage: {
    fontSize: 14,
    color: COLORS.muted,
    textAlign: "center",
    marginTop: 10,
    lineHeight: 22,
  },
  retryButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 32,
    paddingVertical: 13,
    borderRadius: 12,
    marginTop: 24,
  },
  retryText: {
    color: "#FFFFFF",
    fontWeight: "700",
  },
  backButton: {
    padding: 14,
    marginTop: 8,
  },
  backText: {
    color: COLORS.primary,
    fontWeight: "700",
  },
  header: {
    paddingTop: 58,
    paddingHorizontal: 20,
    paddingBottom: 24,
    backgroundColor: COLORS.primary,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  headerLabel: {
    color: "#C6E5D2",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.4,
  },
  headerTitle: {
    color: "#FFFFFF",
    fontSize: 25,
    fontWeight: "900",
    marginTop: 8,
  },
  headerSubtitle: {
    color: "#E0F0E7",
    fontSize: 13,
    marginTop: 6,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
  },
  avatarText: {
    color: COLORS.primary,
    fontSize: 21,
    fontWeight: "900",
  },
  profileCard: {
    marginHorizontal: 16,
    marginTop: -1,
    backgroundColor: COLORS.surface,
    padding: 16,
    borderRadius: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: "800",
  },
  profileEmail: {
    color: COLORS.muted,
    fontSize: 12,
    marginTop: 4,
  },
  roleBadge: {
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 8,
  },
  roleText: {
    color: COLORS.primary,
    fontSize: 10,
    fontWeight: "900",
  },
  sectionHeader: {
    marginTop: 26,
    marginBottom: 14,
    marginHorizontal: 18,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  sectionTitle: {
    marginTop: 24,
    marginBottom: 14,
    marginHorizontal: 18,
    color: COLORS.text,
    fontSize: 18,
    fontWeight: "900",
  },
  liveText: {
    color: COLORS.primary,
    fontSize: 10,
    fontWeight: "900",
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 12,
    gap: 10,
  },
  statCard: {
    width: "48%",
    flexGrow: 1,
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 15,
    minHeight: 130,
  },
  statIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  statTitle: {
    fontSize: 12,
    color: COLORS.muted,
    fontWeight: "600",
  },
  statValue: {
    fontSize: 25,
    fontWeight: "900",
    marginTop: 5,
  },
  revenueCard: {
    marginHorizontal: 16,
    marginTop: 20,
    padding: 22,
    borderRadius: 18,
    backgroundColor: "#183D2C",
  },
  revenueLabel: {
    color: "#B8D9C7",
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1,
  },
  revenueAmount: {
    color: "#FFFFFF",
    fontSize: 32,
    fontWeight: "900",
    marginTop: 12,
  },
  revenueFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 18,
    borderTopWidth: 1,
    borderTopColor: "#476554",
    paddingTop: 14,
  },
  revenueFooterText: {
    color: "#D2E8DB",
    fontSize: 12,
    fontWeight: "600",
  },
  statusCard: {
    marginHorizontal: 16,
    backgroundColor: COLORS.surface,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 11,
  },
  statusLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  statusDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
  },
  statusLabel: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: "600",
  },
  statusValue: {
    color: COLORS.text,
    fontWeight: "900",
    fontSize: 15,
  },
  orderCount: {
    color: COLORS.muted,
    fontSize: 12,
    fontWeight: "600",
  },
  orderCard: {
    backgroundColor: COLORS.surface,
    marginHorizontal: 16,
    marginBottom: 10,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 15,
  },
  orderTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  orderNumber: {
    color: COLORS.primary,
    fontSize: 13,
    fontWeight: "900",
  },
  orderAmount: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: "900",
  },
  customerName: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: "600",
    marginTop: 10,
  },
  orderBottom: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 12,
  },
  orderDate: {
    color: COLORS.muted,
    fontSize: 11,
  },
  orderBadge: {
    backgroundColor: COLORS.primaryLight,
    borderRadius: 7,
    paddingHorizontal: 9,
    paddingVertical: 6,
  },
  orderBadgeText: {
    color: COLORS.primary,
    fontSize: 9,
    fontWeight: "900",
  },
  emptyCard: {
    marginHorizontal: 16,
    backgroundColor: COLORS.surface,
    padding: 28,
    borderRadius: 16,
    alignItems: "center",
  },
  emptyIcon: {
    fontSize: 36,
  },
  emptyTitle: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: "800",
    marginTop: 12,
  },
  emptyText: {
    color: COLORS.muted,
    fontSize: 12,
    marginTop: 6,
  },
  homeButton: {
    marginHorizontal: 16,
    marginTop: 24,
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    padding: 15,
    alignItems: "center",
  },
  homeButtonText: {
    color: "#FFFFFF",
    fontWeight: "800",
    fontSize: 14,
  },
  footerText: {
    color: COLORS.muted,
    textAlign: "center",
    fontSize: 11,
    marginTop: 20,
    marginBottom: 30,
  },

  managementSection: {
  marginTop: 16,
  paddingTop: 14,
  borderTopWidth: 1,
  borderTopColor: COLORS.border,
},

managementTitle: {
  color: COLORS.text,
  fontSize: 12,
  fontWeight: "800",
  marginBottom: 10,
},

statusOptions: {
  flexDirection: "row",
  flexWrap: "wrap",
  gap: 7,
},

statusOption: {
  paddingHorizontal: 10,
  paddingVertical: 8,
  borderRadius: 8,
  backgroundColor: "#F1F4F2",
  borderWidth: 1,
  borderColor: COLORS.border,
},

activeStatusOption: {
  backgroundColor: COLORS.primary,
  borderColor: COLORS.primary,
},

activePaymentOption: {
  backgroundColor: COLORS.blue,
  borderColor: COLORS.blue,
},

statusOptionText: {
  fontSize: 9,
  fontWeight: "800",
  color: COLORS.text,
},

activeStatusOptionText: {
  color: "#FFFFFF",
},

actionMessage: {
  marginHorizontal: 16,
  marginBottom: 12,
  padding: 12,
  borderRadius: 10,
  backgroundColor: COLORS.primaryLight,
},

actionMessageText: {
  color: COLORS.primary,
  fontSize: 12,
  fontWeight: "700",
},

viewDetailsButton: {
  backgroundColor: "#16834A",
  paddingVertical: 13,
  paddingHorizontal: 16,
  borderRadius: 12,
  alignItems: "center",
  marginTop: 14,
},

viewDetailsButtonText: {
  color: "#FFFFFF",
  fontSize: 13,
  fontWeight: "800",
},

addProductButton: {
  flexDirection: "row",
  alignItems: "center",
  backgroundColor: "#15803D",
  padding: 17,
  borderRadius: 16,
  marginBottom: 20,
  gap: 13,
},
addProductIcon: {
  fontSize: 30,
  color: "#FFFFFF",
  fontWeight: "700",
},
addProductTitle: {
  fontSize: 15,
  fontWeight: "800",
  color: "#FFFFFF",
},
addProductSubtitle: {
  fontSize: 11,
  color: "#DCFCE7",
  marginTop: 4,
},
addProductArrow: {
  fontSize: 24,
  color: "#FFFFFF",
  fontWeight: "700",
},

});
