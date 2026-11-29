import React, { useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { colors, Button, Field, IconButton, Input, RadioGroup } from "glacia-native";
import { HugeiconsIcon } from "@hugeicons/react-native";
import ChevronLeftIcon from "@hugeicons/core-free-icons/ChevronLeftIcon";
import { useBasket, type Order } from "./state";
import { Figure, Panel, RowSeparator, Ruled, SectionTitle, T, accentColor, money } from "./ui";

export default function CheckoutScreen() {
  const basket = useBasket();
  const [placed, setPlaced] = useState<Order | null>(null);

  const [addingAddress, setAddingAddress] = useState(false);
  const [label, setLabel] = useState("");
  const [line, setLine] = useState("");
  const [city, setCity] = useState("");
  const [addressError, setAddressError] = useState<string | undefined>();

  const saveAddress = () => {
    if (!label.trim() || !line.trim() || !city.trim()) {
      setAddressError("Fill in a label, street address and city");
      return;
    }
    basket.addAddress(label, line, city);
    setLabel("");
    setLine("");
    setCity("");
    setAddressError(undefined);
    setAddingAddress(false);
  };

  /* ------------------------- success state ------------------------- */
  if (placed) {
    return (
      <ScrollView
        style={styles.screen}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.success}>
          <T variant="title">Order placed</T>
          <Figure variant="body" muted style={styles.successText}>
            Order {placed.number} · {money(placed.total)}
          </Figure>
          <View style={styles.wide}>
            <Ruled>
              <View style={styles.totalRow}>
                <T variant="body" muted>
                  Arriving
                </T>
                <Figure variant="body">{placed.slotLabel}</Figure>
              </View>
              <View style={styles.totalRow}>
                <T variant="body" muted>
                  Deliver to
                </T>
                <T variant="body">{placed.addressLabel}</T>
              </View>
              <View style={styles.totalRow}>
                <T variant="body" muted>
                  Paid with
                </T>
                <T variant="body">{placed.paymentLabel}</T>
              </View>
              <View style={styles.totalRow}>
                <T variant="body" muted>
                  Items
                </T>
                <Figure variant="body">
                  {placed.lines.reduce((s, l) => s + l.qty, 0)}
                </Figure>
              </View>
            </Ruled>
          </View>
          <Button
            isDark={basket.darkMode}
            accessibilityLabel="View my orders"
            variant="filled"
            tint={accentColor(basket.backdrop)}
            size="lg"
            style={styles.wide}
            onPress={() => router.replace("/templates/grocery/(tabs)/orders")}
          >
            View my orders
          </Button>
          <Button
            isDark={basket.darkMode}
            accessibilityLabel="Continue shopping"
            variant="ghost"
            onPress={() => router.replace("/templates/grocery/(tabs)")}
          >
            Continue shopping
          </Button>
        </View>
      </ScrollView>
    );
  }

  /* --------------------------- form state --------------------------- */
  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <IconButton
          accessibilityLabel="Back"
          onPress={() => router.back()}
          isDark={basket.darkMode}
          icon={<HugeiconsIcon icon={ChevronLeftIcon} size={20} color={colors[basket.darkMode ? "dark" : "light"].foreground} />}
        />
        <View style={styles.flex}>
          <T variant="title">Checkout</T>
          <Figure variant="body" muted style={styles.subtitle}>
            {basket.cartCount} items · {money(basket.cartTotal)}
          </Figure>
        </View>
      </View>

      {/* Address */}
      <View>
        <SectionTitle>Deliver to</SectionTitle>
        <RadioGroup
          accessibilityLabel="Delivery address"
          isDark={basket.darkMode}
          value={basket.selectedAddressId}
          onValueChange={basket.setSelectedAddressId}
          options={basket.addresses.map((a) => ({
            value: a.id,
            label: a.label,
            description: `${a.line}, ${a.city}`,
          }))}
        />
        {addingAddress ? (
          <Panel style={styles.addressForm}>
            <Field label="Label" isDark={basket.darkMode}>
              <Input
                isDark={basket.darkMode}
                value={label}
                onChangeText={setLabel}
                placeholder="e.g. Parents' house"
                accessibilityLabel="Address label"
              />
            </Field>
            <Field label="Street address" isDark={basket.darkMode}>
              <Input
                isDark={basket.darkMode}
                value={line}
                onChangeText={setLine}
                placeholder="Street and number"
                accessibilityLabel="Street address"
              />
            </Field>
            <Field label="City" error={addressError} isDark={basket.darkMode}>
              <Input
                isDark={basket.darkMode}
                value={city}
                onChangeText={setCity}
                placeholder="City"
                accessibilityLabel="City"
                invalid={!!addressError}
              />
            </Field>
            <Button
              isDark={basket.darkMode}
              accessibilityLabel="Save address"
              variant="filled"
              tint={accentColor(basket.backdrop)}
              onPress={saveAddress}
            >
              Save address
            </Button>
            <Button
              isDark={basket.darkMode}
              accessibilityLabel="Cancel adding address"
              variant="ghost"
              onPress={() => setAddingAddress(false)}
            >
              Cancel
            </Button>
          </Panel>
        ) : (
          <Button
            isDark={basket.darkMode}
            accessibilityLabel="Add a new address"
            variant="ghost"
            onPress={() => setAddingAddress(true)}
          >
            Add a new address
          </Button>
        )}
      </View>

      {/* Slot */}
      <View>
        <SectionTitle>Delivery slot</SectionTitle>
        <View style={styles.slotRow}>
          <View style={styles.flex}>
            <Figure variant="body">
              {basket.slot.dateLabel} · {basket.slot.windowLabel}
            </Figure>
          </View>
          <Button
            isDark={basket.darkMode}
            accessibilityLabel="Change delivery slot"
            variant="ghost"
            size="sm"
            onPress={() => router.push("/templates/grocery/slot")}
          >
            Change
          </Button>
        </View>
      </View>

      {/* Payment */}
      <View>
        <SectionTitle>Payment</SectionTitle>
        <RadioGroup
          accessibilityLabel="Payment method"
          isDark={basket.darkMode}
          value={basket.selectedPaymentId}
          onValueChange={basket.setSelectedPaymentId}
          options={basket.paymentMethods.map((p) => ({
            value: p.id,
            label: p.label,
            description: p.detail,
          }))}
        />
      </View>

      {/* Summary — a receipt, not a card */}
      <View style={styles.totals}>
        <View style={styles.totalRow}>
          <T variant="body" muted>
            Subtotal
          </T>
          <Figure variant="body">{money(basket.cartSubtotal)}</Figure>
        </View>
        <View style={styles.totalRow}>
          <T variant="body" muted>
            Delivery
          </T>
          <Figure variant="body">
            {basket.deliveryFee === 0 ? "Free" : money(basket.deliveryFee)}
          </Figure>
        </View>
      </View>
      <RowSeparator />
      <View style={styles.totals}>
        <View style={styles.totalRow}>
          <T variant="heading">Total</T>
          <Figure variant="heading">{money(basket.cartTotal)}</Figure>
        </View>
      </View>

      <Button
        isDark={basket.darkMode}
        accessibilityLabel="Place order"
        variant="filled"
        tint={accentColor(basket.backdrop)}
        size="lg"
        disabled={basket.cart.length === 0}
        onPress={() => setPlaced(basket.placeOrder())}
      >{`Place order · ${money(basket.cartTotal)}`}</Button>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  wide: { alignSelf: "stretch" },
  screen: { flex: 1 },
  content: {
    paddingHorizontal: 24,
    paddingTop: 112,
    paddingBottom: 40,
    gap: 24,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  subtitle: {
    marginTop: 4,
  },
  addressForm: {
    gap: 12,
    marginTop: 12,
  },
  slotRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 16,
  },
  totals: {
    paddingHorizontal: 16,
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 8,
    paddingHorizontal: 16,
    gap: 12,
  },
  success: {
    alignItems: "center",
    gap: 12,
    paddingTop: 32,
  },
  successText: {
    textAlign: "center",
  },
});
