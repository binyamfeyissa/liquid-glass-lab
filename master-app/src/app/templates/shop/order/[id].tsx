import React from "react";
import { StyleSheet, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Button } from "glacia-native";

import { useShop, type OrderStatus } from "../state";
import { productById } from "../data";
import {
  Figure,
  OpenList,
  ProductVisual,
  RowSeparator,
  Screen,
  SectionTitle,
  T,
  accentColor,
  statusColor,
} from "../ui";

const STAGES: OrderStatus[] = ["Processing", "Shipped", "Delivered"];

/**
 * Order tracker — three dots on a rule, filled up to the order's current
 * stage. The library ships no stage/step indicator, so this is a small
 * template-local composition.
 */
function StageTracker({ status }: { status: OrderStatus }) {
  const current = STAGES.indexOf(status);
  return (
    <View style={styles.tracker}>
      {STAGES.map((stage, i) => {
        const done = i <= current;
        return (
          <React.Fragment key={stage}>
            {i > 0 ? (
              <View style={[styles.trackRule, done && styles.trackRuleDone]} />
            ) : null}
            <View style={styles.trackStep}>
              <View
                style={[
                  styles.trackDot,
                  { backgroundColor: done ? statusColor(stage) : "transparent" },
                  !done && styles.trackDotTodo,
                ]}
              />
              <T variant="caption" muted={i !== current}>
                {stage}
              </T>
            </View>
          </React.Fragment>
        );
      })}
    </View>
  );
}

export default function OrderDetailScreen() {
  const shop = useShop();
  const { id } = useLocalSearchParams<{ id: string }>();
  const order = shop.orders.find((o) => o.id === id);

  if (!order) {
    return (
      <Screen title="Order not found" subtitle="This order is not in the list">
        <Button
          isDark={shop.darkMode}
          accessibilityLabel="Back to orders"
          variant="glass"
          onPress={() => router.push("/templates/shop/(tabs)/orders")}
        >
          Back to orders
        </Button>
      </Screen>
    );
  }

  const buyAgain = () => {
    for (const item of order.items) {
      shop.addToCart(item.productId, item.finish, item.qty);
    }
    router.push("/templates/shop/cart");
  };

  return (
    <Screen title={order.number} subtitle={`Placed ${order.dateLabel}`}>
      <View>
        <View style={styles.statusRow}>
          <View style={[styles.dot, { backgroundColor: statusColor(order.status) }]} />
          <T variant="body">{order.status}</T>
          <T variant="body" muted>
            {order.status === "Delivered"
              ? "Delivered to your door"
              : order.status === "Shipped"
                ? "On its way to you"
                : "Being prepared in the studio"}
          </T>
        </View>
        <StageTracker status={order.status} />
      </View>

      <View>
        <SectionTitle>Items</SectionTitle>
        <OpenList>
          {order.items.map((item) => {
            const product = productById(item.productId);
            return (
              <View key={`${item.productId}-${item.finish}`} style={styles.itemRow}>
                <View style={styles.thumb}>
                  <ProductVisual product={product} finish={item.finish} height={56} radius={10} />
                </View>
                <View style={styles.flex}>
                  <T variant="body" numberOfLines={1}>
                    {item.name}
                  </T>
                  <T variant="caption" muted>
                    {item.finish} · Qty {item.qty}
                  </T>
                </View>
                <Figure value={item.price * item.qty} />
              </View>
            );
          })}
        </OpenList>
      </View>

      <View>
        <SectionTitle>Summary</SectionTitle>
        <View style={styles.summary}>
          <View style={styles.summaryRow}>
            <T variant="body" muted>Subtotal</T>
            <Figure value={order.subtotal} />
          </View>
          {order.discount > 0 ? (
            <View style={styles.summaryRow}>
              <T variant="body" muted>Discount (GLASS10)</T>
              <Figure value={-order.discount} />
            </View>
          ) : null}
          <View style={styles.summaryRow}>
            <T variant="body" muted>Shipping</T>
            {order.shipping === 0 ? (
              <T variant="body">Free</T>
            ) : (
              <Figure value={order.shipping} />
            )}
          </View>
          <RowSeparator />
          <View style={styles.summaryRow}>
            <T variant="heading">Total</T>
            <Figure value={order.total} variant="heading" />
          </View>
        </View>
      </View>

      <View>
        <SectionTitle>Delivery & payment</SectionTitle>
        <View style={styles.summary}>
          <View style={styles.summaryRow}>
            <T variant="body" muted>Ship to</T>
            <T variant="body" style={styles.rightText}>{order.addressLabel}</T>
          </View>
          <View style={styles.summaryRow}>
            <T variant="body" muted>Paid with</T>
            <T variant="body">{order.paymentLabel}</T>
          </View>
        </View>
      </View>

      <Button
        isDark={shop.darkMode}
        accessibilityLabel="Buy these items again"
        variant="filled"
        tint={accentColor(shop.backdrop)}
        onPress={buyAgain}
      >
        Buy again
      </Button>
      <Button
        isDark={shop.darkMode}
        accessibilityLabel="Back to orders"
        variant="ghost"
        onPress={() => router.push("/templates/shop/(tabs)/orders")}
      >
        Back to orders
      </Button>
    </Screen>
  );
}

const styles = StyleSheet.create({
  statusRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  tracker: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginTop: 20,
  },
  trackStep: { alignItems: "center", gap: 6, width: 72 },
  trackDot: { width: 12, height: 12, borderRadius: 6 },
  trackDotTodo: { borderWidth: 1.5, borderColor: "rgba(128,128,128,0.6)" },
  trackRule: {
    flex: 1,
    height: 1.5,
    backgroundColor: "rgba(128,128,128,0.35)",
    marginTop: 5,
  },
  trackRuleDone: { backgroundColor: "rgba(128,128,128,0.7)" },
  flex: { flex: 1 },
  itemRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 10,
  },
  thumb: { width: 72 },
  summary: { gap: 4 },
  summaryRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 8,
    gap: 12,
  },
  rightText: { flexShrink: 1, textAlign: "right" },
});
