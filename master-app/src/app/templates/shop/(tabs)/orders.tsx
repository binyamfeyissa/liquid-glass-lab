import React from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { Button } from "glacia-native";
import { HugeiconsIcon } from "@hugeicons/react-native";
import ChevronRightIcon from "@hugeicons/core-free-icons/ChevronRightIcon";
import PackageIcon from "@hugeicons/core-free-icons/PackageIcon";

import { useShop, type Order } from "../state";
import { EmptyState, OpenList, Screen, T, accentColor, money, statusColor } from "../ui";
import { colors as libColors } from "glacia-native";

function OrderRow({ order }: { order: Order }) {
  const shop = useShop();
  const muted = shop.darkMode ? libColors.dark.muted : libColors.light.muted;
  return (
    <Pressable
      onPress={() => router.push(`/templates/shop/order/${order.id}`)}
      accessibilityRole="button"
      accessibilityLabel={`Order ${order.number}, ${order.status}`}
      style={({ pressed }) => [
        styles.row,
        pressed && {
          backgroundColor: shop.darkMode ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.05)",
        },
      ]}
    >
      <View style={styles.flex}>
        <T variant="body">{order.number}</T>
        <T variant="caption" muted>
          {order.dateLabel} · {order.items.reduce((s, it) => s + it.qty, 0)} items · {money(order.total)}
        </T>
      </View>
      <View style={styles.status}>
        <View style={[styles.dot, { backgroundColor: statusColor(order.status) }]} />
        <T variant="caption">{order.status}</T>
      </View>
      <HugeiconsIcon icon={ChevronRightIcon} size={18} color={muted} />
    </Pressable>
  );
}

export default function OrdersScreen() {
  const shop = useShop();
  const muted = shop.darkMode ? libColors.dark.muted : libColors.light.muted;

  return (
    <Screen belowTabBar title="Orders" subtitle="Everything you have ordered from Lumen">
      {shop.orders.length === 0 ? (
        <EmptyState
          icon={<HugeiconsIcon icon={PackageIcon} size={28} color={muted} />}
          title="No orders yet"
          body="When you place an order it will show up here with its tracking status"
        >
          <Button
            isDark={shop.darkMode}
            accessibilityLabel="Browse products"
            variant="filled"
            tint={accentColor(shop.backdrop)}
            onPress={() => router.push("/templates/shop/(tabs)/shop")}
          >
            Browse products
          </Button>
        </EmptyState>
      ) : (
        <OpenList>
          {shop.orders.map((order) => (
            <OrderRow key={order.id} order={order} />
          ))}
        </OpenList>
      )}
      <T variant="caption" muted style={styles.foot}>
        Questions about an order? Every order carries a 60-day return window
      </T>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 12,
    borderRadius: 12,
  },
  flex: { flex: 1, gap: 2 },
  status: { flexDirection: "row", alignItems: "center", gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  foot: { textAlign: "center" },
});
