import React, { useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { Button, Field, Input, Progress, Stepper } from "glacia-native";
import { HugeiconsIcon } from "@hugeicons/react-native";
import ShoppingBag01Icon from "@hugeicons/core-free-icons/ShoppingBag01Icon";

import { useShop, FREE_SHIPPING_OVER, type CartLine } from "./state";
import { productById } from "./data";
import {
  EmptyState,
  Figure,
  OpenList,
  ProductVisual,
  RowSeparator,
  SectionTitle,
  T,
  accentColor,
  money,
} from "./ui";
import { colors as libColors } from "glacia-native";

function CartRow({ line }: { line: CartLine }) {
  const shop = useShop();
  const product = productById(line.productId);
  return (
    <View style={styles.row}>
      <View style={styles.thumb}>
        <ProductVisual product={product} finish={line.finish} height={72} radius={12} />
      </View>
      <View style={styles.flex}>
        <T variant="body" numberOfLines={2}>
          {product.name}
        </T>
        <T variant="caption" muted>
          {line.finish} · {money(product.price)} each
        </T>
        <View style={styles.rowControls}>
          <Stepper
            value={line.qty}
            onValueChange={(qty) => shop.setLineQty(line.key, qty)}
            min={0}
            max={12}
            accessibilityLabel={`Quantity for ${product.name}`}
            isDark={shop.darkMode}
          />
          <Button
            isDark={shop.darkMode}
            accessibilityLabel={`Remove ${product.name} from cart`}
            variant="ghost"
            size="sm"
            onPress={() => shop.removeLine(line.key)}
          >
            Remove
          </Button>
        </View>
      </View>
      <Figure value={product.price * line.qty} />
    </View>
  );
}

export default function CartScreen() {
  const shop = useShop();
  const [promoInput, setPromoInput] = useState("");
  const [promoError, setPromoError] = useState<string | undefined>();

  const afterDiscount = shop.cartSubtotal - shop.promoDiscount;
  const shipping = shop.shippingFor(afterDiscount);
  const total = afterDiscount + shipping;
  const awayFromFree = FREE_SHIPPING_OVER - afterDiscount;
  const freeShipProgress = Math.min(100, Math.max(0, (afterDiscount / FREE_SHIPPING_OVER) * 100));
  const muted = shop.darkMode ? libColors.dark.muted : libColors.light.muted;

  const applyPromo = () => {
    if (!promoInput.trim()) {
      setPromoError("Enter a code — try GLASS10");
      return;
    }
    if (shop.applyPromo(promoInput)) {
      setPromoError(undefined);
      setPromoInput("");
    } else {
      setPromoError("That code is not valid for this shop");
    }
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.topBar}>
        <Button
          isDark={shop.darkMode}
          accessibilityLabel="Back"
          variant="ghost"
          size="sm"
          onPress={() => router.back()}
        >
          Back
        </Button>
        <T variant="heading">Cart</T>
        <View style={styles.spacer} />
      </View>

      {shop.cart.length === 0 ? (
        <EmptyState
          icon={<HugeiconsIcon icon={ShoppingBag01Icon} size={28} color={muted} />}
          title="Your cart is empty"
          body="Add a piece from the shop and it will show up here"
        >
          <Button
            isDark={shop.darkMode}
            accessibilityLabel="Browse products"
            variant="filled"
            tint={accentColor(shop.backdrop)}
            onPress={() => router.replace("/templates/shop/(tabs)/shop")}
          >
            Browse products
          </Button>
        </EmptyState>
      ) : (
        <>
          <OpenList>
            {shop.cart.map((line) => (
              <CartRow key={line.key} line={line} />
            ))}
          </OpenList>

          {/* Free-shipping progress */}
          <View>
            <Progress
              value={freeShipProgress}
              tint={accentColor(shop.backdrop)}
              accessibilityLabel="Progress towards free shipping"
              isDark={shop.darkMode}
            />
            <T variant="caption" muted style={styles.shipNote}>
              {shipping === 0
                ? "Free shipping unlocked"
                : `Add ${money(awayFromFree)} more for free shipping`}
            </T>
          </View>

          {/* Promo code */}
          <View>
            <SectionTitle>Promo code</SectionTitle>
            {shop.promoCode ? (
              <View style={styles.promoApplied}>
                <View style={styles.flex}>
                  <T variant="body">{shop.promoCode} applied</T>
                  <T variant="caption" muted>
                    10% off your subtotal — {money(shop.promoDiscount)} saved
                  </T>
                </View>
                <Button
                  isDark={shop.darkMode}
                  accessibilityLabel="Remove promo code"
                  variant="ghost"
                  size="sm"
                  onPress={shop.removePromo}
                >
                  Remove
                </Button>
              </View>
            ) : (
              <View style={styles.promoRow}>
                <View style={styles.flex}>
                  <Field error={promoError} isDark={shop.darkMode}>
                    <Input
                      value={promoInput}
                      onChangeText={setPromoInput}
                      placeholder="Try GLASS10"
                      accessibilityLabel="Promo code"
                      autoCapitalize="characters"
                      autoCorrect={false}
                      invalid={!!promoError}
                      isDark={shop.darkMode}
                    />
                  </Field>
                </View>
                <Button isDark={shop.darkMode} accessibilityLabel="Apply promo code" onPress={applyPromo}>
                  Apply
                </Button>
              </View>
            )}
          </View>

          {/* Totals — an open receipt, nothing hidden */}
          <View>
            <SectionTitle>Summary</SectionTitle>
            <View style={styles.summary}>
              <View style={styles.summaryRow}>
                <T variant="body" muted>Subtotal</T>
                <Figure value={shop.cartSubtotal} />
              </View>
              {shop.promoDiscount > 0 ? (
                <View style={styles.summaryRow}>
                  <T variant="body" muted>Discount (GLASS10)</T>
                  <Figure value={-shop.promoDiscount} />
                </View>
              ) : null}
              <View style={styles.summaryRow}>
                <T variant="body" muted>Shipping</T>
                {shipping === 0 ? (
                  <T variant="body">Free</T>
                ) : (
                  <Figure value={shipping} />
                )}
              </View>
              <RowSeparator />
              <View style={styles.summaryRow}>
                <T variant="heading">Total</T>
                <Figure value={total} variant="heading" />
              </View>
            </View>
          </View>

          <Button
            isDark={shop.darkMode}
            accessibilityLabel="Go to checkout"
            variant="filled"
            size="lg"
            tint={accentColor(shop.backdrop)}
            onPress={() => router.push("/templates/shop/checkout")}
          >{`Checkout · ${money(total)}`}</Button>
          <Button
            isDark={shop.darkMode}
            accessibilityLabel="Clear cart"
            variant="ghost"
            onPress={shop.clearCart}
          >
            Clear cart
          </Button>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: {
    paddingHorizontal: 24,
    paddingTop: 56,
    paddingBottom: 28,
    gap: 24,
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  spacer: { width: 64 },
  flex: { flex: 1 },
  row: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    paddingVertical: 12,
  },
  thumb: { width: 88 },
  rowControls: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 8,
  },
  shipNote: { marginTop: 8 },
  promoRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
  },
  promoApplied: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 4,
  },
  summary: { gap: 4 },
  summaryRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 8,
    gap: 12,
  },
});
