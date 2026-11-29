import React, { useState } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { colors, Avatar, Chip } from "glacia-native";
import { HugeiconsIcon } from "@hugeicons/react-native";
import Location01Icon from "@hugeicons/core-free-icons/Location01Icon";
import Search01Icon from "@hugeicons/core-free-icons/Search01Icon";

import { AISLES, PRODUCTS, USER_IMAGE, productsInAisle } from "../data";
import { useBasket } from "../state";
import {
  AddControl,
  CART_BAR_GAP,
  CART_BAR_HEIGHT,
  CartBar,
  CartButton,
  Figure,
  ProductRow,
  ProductVisual,
  Ruled,
  SectionTitle,
  TAB_BAR_CLEARANCE,
  T,
  accentColor,
  chromeColors,
  money,
} from "../ui";

export default function HomeScreen() {
  const basket = useBasket();
  const [aisleFilter, setAisleFilter] = useState<string>("all");

  const deal = PRODUCTS.find((p) => p.compareAt) ?? PRODUCTS[0];
  const visibleAisles =
    aisleFilter === "all"
      ? AISLES
      : AISLES.filter((a) => a.id === aisleFilter);

  return (
    <View style={styles.root}>
      <ScrollView
        style={styles.screen}
        contentContainerStyle={[
          styles.content,
          {
            paddingBottom:
              basket.cartCount > 0
                ? TAB_BAR_CLEARANCE + CART_BAR_HEIGHT + CART_BAR_GAP
                : TAB_BAR_CLEARANCE,
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Header — the store, then the person */}
        <View style={styles.header}>
          <Avatar name={basket.userName} size="lg" isDark={basket.darkMode} source={USER_IMAGE} />
          <View style={styles.flex}>
            <T variant="caption" muted>
              Basket
            </T>
            <T variant="heading">{basket.userName}</T>
          </View>
          <CartButton />
        </View>

        {/* Delivery context — tap to change the slot */}
        <Pressable
          onPress={() => router.push("/templates/grocery/slot")}
          accessibilityRole="button"
          accessibilityLabel={`Delivery slot ${basket.slotLabel}. Change slot`}
          style={styles.deliveryRow}
        >
          <HugeiconsIcon
            icon={Location01Icon}
            size={20}
            color={colors[basket.darkMode ? "dark" : "light"].muted}
          />
          <View style={styles.flex}>
            <T variant="label" muted>
              Deliver to {basket.selectedAddress.label} ·{" "}
              {basket.selectedAddress.line}
            </T>
            <Figure variant="heading" style={styles.slotValue}>
              {basket.slot.dateLabel} · {basket.slot.windowLabel}
            </Figure>
          </View>
          <T variant="body" style={{ color: accentColor(basket.backdrop) }}>
            Change
          </T>
        </Pressable>

        {/* Search field — opens the dedicated search screen */}
        <Pressable
          onPress={() => router.push("/templates/grocery/search")}
          accessibilityRole="button"
          accessibilityLabel="Search groceries"
          style={{
            ...styles.searchField,
            backgroundColor: chromeColors(basket.backdrop).fill,
          }}
        >
          <HugeiconsIcon
            icon={Search01Icon}
            size={20}
            color={colors[basket.darkMode ? "dark" : "light"].muted}
          />
          <T variant="body" muted>
            Search salmon, sourdough, eggs
          </T>
        </Pressable>

        {/* Aisle chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chips}
        >
          <Chip
            label="All aisles"
            isDark={basket.darkMode}
            selected={aisleFilter === "all"}
            onPress={() => setAisleFilter("all")}
          />
          {AISLES.map((aisle) => (
            <Chip
              key={aisle.id}
              label={aisle.name}
              isDark={basket.darkMode}
              selected={aisleFilter === aisle.id}
              onPress={() =>
                setAisleFilter(aisleFilter === aisle.id ? "all" : aisle.id)
              }
            />
          ))}
        </ScrollView>

        {/* Deal of the day — the photo is the hero, open on the backdrop */}
        {aisleFilter === "all" || aisleFilter === deal.aisleId ? (
          <View>
            <SectionTitle>Deal of the day</SectionTitle>
            <Pressable
              onPress={() => router.push(`/templates/grocery/product/${deal.id}`)}
              accessibilityRole="button"
              accessibilityLabel={`View ${deal.name}`}
            >
              <ProductVisual product={deal} height={180} radius={16} />
            </Pressable>
            <View style={styles.dealBody}>
              <View style={styles.flex}>
                <T variant="heading">{deal.name}</T>
                <T variant="caption" muted style={styles.description}>
                  {deal.detail} · {deal.unit}
                </T>
                <View style={styles.priceLine}>
                  <Figure variant="body" muted style={styles.strike}>
                    {money(deal.compareAt ?? deal.price)}
                  </Figure>
                  <Figure variant="heading">{money(deal.price)}</Figure>
                  <Figure variant="caption" muted>
                    Save {money((deal.compareAt ?? deal.price) - deal.price)}
                  </Figure>
                </View>
              </View>
              <AddControl product={deal} />
            </View>
          </View>
        ) : null}

        {/* Aisle sections — ruled rows, no cards */}
        {visibleAisles.map((aisle) => {
          const items = productsInAisle(aisle.id).slice(0, 3);
          if (items.length === 0) return null;
          return (
            <View key={aisle.id}>
              <View style={styles.sectionHead}>
                <View style={styles.flex}>
                  <SectionTitle>
                    {aisle.name} · {aisle.tagline}
                  </SectionTitle>
                </View>
                <Pressable
                  onPress={() => router.push(`/templates/grocery/aisle/${aisle.id}`)}
                  accessibilityRole="button"
                  accessibilityLabel={`See all of ${aisle.name}`}
                >
                  <T
                    variant="caption"
                    style={{ color: accentColor(basket.backdrop) }}
                  >
                    See all
                  </T>
                </Pressable>
              </View>
              <Ruled>
                {items.map((product) => (
                  <ProductRow key={product.id} product={product} />
                ))}
              </Ruled>
            </View>
          );
        })}

        <T variant="caption" muted style={styles.footNote}>
          Prices include VAT · Free delivery over $40
        </T>
      </ScrollView>
      <CartBar aboveTabBar />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  flex: { flex: 1 },
  screen: { flex: 1 },
  content: {
    paddingHorizontal: 24,
    paddingTop: 112,
    paddingBottom: 128,
    gap: 24,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  deliveryRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 4,
  },
  slotValue: {
    marginTop: 4,
  },
  searchField: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  chips: {
    gap: 8,
    paddingRight: 8,
  },
  dealBody: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 12,
    marginTop: 12,
  },
  description: {
    marginTop: 2,
  },
  priceLine: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 8,
  },
  strike: {
    textDecorationLine: "line-through",
  },
  sectionHead: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  footNote: {
    textAlign: "center",
  },
});
