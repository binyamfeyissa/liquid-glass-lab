import React, { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { Button, Chip, Separator } from "glacia-native";
import { HugeiconsIcon } from "@hugeicons/react-native";
import Search01Icon from "@hugeicons/core-free-icons/Search01Icon";

import { useShop } from "../state";
import { CATEGORIES, type Category } from "../data";
import {
  CartButton,
  Price,
  ProductTile,
  ProductVisual,
  SectionTitle,
  T,
  accentColor,
} from "../ui";
import { colors as libColors } from "glacia-native";

type Filter = Category | "All";

export default function HomeScreen() {
  const shop = useShop();
  const [filter, setFilter] = useState<Filter>("All");

  const hero = shop.products.find((p) => p.id === "orb-table-lamp") ?? shop.products[0];
  const featured = shop.products.filter((p) => p.featured);
  const visible = useMemo(
    () => (filter === "All" ? shop.products : shop.products.filter((p) => p.category === filter)),
    [filter, shop.products],
  );

  // Pair the grid products into two-column rows.
  const rows: (typeof visible)[] = [];
  for (let i = 0; i < visible.length; i += 2) rows.push(visible.slice(i, i + 2));

  const muted = shop.darkMode ? libColors.dark.muted : libColors.light.muted;

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Brand heading */}
      <View style={styles.header}>
        <View style={styles.headerText}>
          <T variant="title">Lumen</T>
          <T variant="body" muted>
            Glassware and homeware
          </T>
        </View>
        <CartButton />
      </View>

      {/* Search entry — opens the dedicated Search screen */}
      <Pressable
        onPress={() => router.push("/templates/shop/search")}
        accessibilityRole="button"
        accessibilityLabel="Search products"
        style={styles.searchRow}
      >
        <HugeiconsIcon icon={Search01Icon} size={20} color={muted} />
        <T variant="body" muted style={styles.flex}>
          Search glassware, lighting, decor
        </T>
      </Pressable>
      <Separator isDark={shop.darkMode} />

      {/* Featured collection — one full-bleed photograph, open type
          underneath. No card around it: the photo is the feature. */}
      <View>
        <SectionTitle>Featured</SectionTitle>
        <Pressable
          onPress={() => router.push(`/templates/shop/product/${hero.id}`)}
          accessibilityRole="button"
          accessibilityLabel={`${hero.name}, view details`}
        >
          <ProductVisual product={hero} height={280} radius={20} showBadge />
        </Pressable>
        <View style={styles.heroBody}>
          <T variant="title">{hero.name}</T>
          <T variant="body" muted numberOfLines={2} style={styles.heroBlurb}>
            {hero.blurb}
          </T>
          <Price product={hero} variant="heading" />
        </View>
        <Button
          isDark={shop.darkMode}
          accessibilityLabel={`Shop the ${hero.name}`}
          variant="filled"
          tint={accentColor(shop.backdrop)}
          onPress={() => router.push(`/templates/shop/product/${hero.id}`)}
          style={styles.heroButton}
        >
          Shop the {hero.name}
        </Button>
      </View>

      {/* Also featured — horizontal row of open tiles */}
      <View>
        <SectionTitle>Also featured</SectionTitle>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.featuredRow}
        >
          {featured
            .filter((p) => p.id !== hero.id)
            .map((product) => (
              <ProductTile key={product.id} product={product} width={168} />
            ))}
        </ScrollView>
      </View>

      {/* Category chips + the catalogue grid */}
      <View>
        <SectionTitle>Browse</SectionTitle>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}
        >
          {(["All", ...CATEGORIES] as Filter[]).map((category) => (
            <Chip
              key={category}
              label={category}
              selected={filter === category}
              onSelectedChange={(selected) => {
                if (selected) setFilter(category);
              }}
              isDark={shop.darkMode}
            />
          ))}
        </ScrollView>
        <View style={styles.grid}>
          {rows.map((pair, i) => (
            <View key={i} style={styles.gridRow}>
              {pair.map((product) => (
                <ProductTile key={product.id} product={product} />
              ))}
              {pair.length === 1 ? <View style={styles.flex} /> : null}
            </View>
          ))}
        </View>
        {visible.length === 0 ? (
          <T variant="body" muted>
            Nothing in this category yet.
          </T>
        ) : null}
      </View>

      <T variant="caption" muted style={styles.foot}>
        Free shipping over $120 · 60-day returns
      </T>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: {
    paddingHorizontal: 24,
    paddingTop: 112,
    paddingBottom: 128,
    gap: 32,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  headerText: { flex: 1, gap: 2 },
  flex: { flex: 1 },
  searchRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 12,
  },
  heroBody: { marginTop: 16, gap: 6 },
  heroBlurb: { lineHeight: 22 },
  heroButton: { marginTop: 16, alignSelf: "stretch" },
  featuredRow: { gap: 16, paddingRight: 4 },
  chipRow: { gap: 8, paddingBottom: 16, paddingRight: 4 },
  grid: { gap: 24 },
  gridRow: { flexDirection: "row", gap: 16 },
  foot: { textAlign: "center" },
});
