import React, { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { Button, Chip, Input } from "glacia-native";
import { HugeiconsIcon } from "@hugeicons/react-native";
import Search01Icon from "@hugeicons/core-free-icons/Search01Icon";

import { useShop } from "./state";
import type { Product } from "./data";
import {
  EmptyState,
  HeartButton,
  OpenList,
  Price,
  ProductVisual,
  SectionTitle,
  T,
} from "./ui";
import { colors as libColors } from "glacia-native";

const RECENT = ["carafe", "lamp", "tumblers", "vase"];

function SearchRow({ product }: { product: Product }) {
  return (
    <View style={styles.row}>
      <Pressable
        onPress={() => router.push(`/templates/shop/product/${product.id}`)}
        accessibilityRole="button"
        accessibilityLabel={`${product.name}, view details`}
        style={styles.rowMain}
      >
        <View style={styles.thumb}>
          <ProductVisual product={product} height={64} radius={12} />
        </View>
        <View style={styles.flex}>
          <T variant="body" numberOfLines={1}>
            {product.name}
          </T>
          <T variant="caption" muted>
            {product.category} · {product.rating.toFixed(1)}
          </T>
          <Price product={product} />
        </View>
      </Pressable>
      <HeartButton productId={product.id} size="sm" />
    </View>
  );
}

export default function SearchScreen() {
  const shop = useShop();
  const [query, setQuery] = useState("");

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return shop.products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.blurb.toLowerCase().includes(q),
    );
  }, [query, shop.products]);

  const bestsellers = shop.products.filter((p) => p.badge === "Bestseller");
  const muted = shop.darkMode ? libColors.dark.muted : libColors.light.muted;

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
        <T variant="heading">Search</T>
        <View style={styles.spacer} />
      </View>

      <Input
        value={query}
        onChangeText={setQuery}
        placeholder="Search glassware, lighting, decor…"
        accessibilityLabel="Search products"
        returnKeyType="search"
        isDark={shop.darkMode}
        autoCapitalize="none"
        autoCorrect={false}
      />

      {query.trim() === "" ? (
        <View style={styles.sections}>
          <View>
            <SectionTitle>Recent searches</SectionTitle>
            <View style={styles.chipRow}>
              {RECENT.map((term) => (
                <Chip
                  key={term}
                  label={term}
                  onPress={() => setQuery(term)}
                  isDark={shop.darkMode}
                />
              ))}
            </View>
          </View>
          <View>
            <SectionTitle>Popular right now</SectionTitle>
            <OpenList>
              {bestsellers.map((product) => (
                <SearchRow key={product.id} product={product} />
              ))}
            </OpenList>
          </View>
        </View>
      ) : results.length === 0 ? (
        <EmptyState
          icon={<HugeiconsIcon icon={Search01Icon} size={28} color={muted} />}
          title={`No matches for “${query.trim()}”`}
          body="Try a category — Drinkware, Tableware, Lighting, Decor — or a piece like “carafe” or “vase”."
        />
      ) : (
        <View>
          <SectionTitle>
            {results.length} result{results.length === 1 ? "" : "s"}
          </SectionTitle>
          <OpenList>
            {results.map((product) => (
              <SearchRow key={product.id} product={product} />
            ))}
          </OpenList>
        </View>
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
    gap: 20,
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  spacer: { width: 64 },
  sections: { gap: 28 },
  chipRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  flex: { flex: 1 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 10,
  },
  rowMain: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  thumb: { width: 80 },
});
