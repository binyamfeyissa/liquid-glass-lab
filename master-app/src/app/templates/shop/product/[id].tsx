import React, { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Accordion, Button, IconButton, Stepper, Toast } from "glacia-native";
import { HugeiconsIcon } from "@hugeicons/react-native";
import ChevronLeftIcon from "@hugeicons/core-free-icons/ChevronLeftIcon";
import StarIcon from "@hugeicons/core-free-icons/StarIcon";
import { colors as libColors } from "glacia-native";

import { useShop } from "../state";
import { PRODUCTS } from "../data";
import {
  CartButton,
  HeartButton,
  Price,
  ProductTile,
  ProductVisual,
  SectionTitle,
  T,
  accentColor,
  money,
} from "../ui";

export default function ProductDetailScreen() {
  const shop = useShop();
  const { id } = useLocalSearchParams<{ id: string }>();
  const product = PRODUCTS.find((p) => p.id === id);

  const [finish, setFinish] = useState<string | undefined>(undefined);
  const [qty, setQty] = useState(1);
  const [toast, setToast] = useState(false);

  const related = useMemo(
    () =>
      product
        ? PRODUCTS.filter((p) => p.category === product.category && p.id !== product.id)
        : [],
    [product],
  );

  if (!product) {
    return (
      <View style={styles.missing}>
        <T variant="heading">Product not found</T>
        <Button
          isDark={shop.darkMode}
          accessibilityLabel="Back to shop"
          variant="glass"
          onPress={() => router.push("/templates/shop/(tabs)/shop")}
          style={styles.missingButton}
        >
          Back to shop
        </Button>
      </View>
    );
  }

  const activeFinish = finish ?? product.finishes[0].name;
  const accent = accentColor(shop.backdrop);

  const addToCart = () => {
    shop.addToCart(product.id, activeFinish, qty);
    setToast(true);
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Big photograph — the controls float on it as glass, never
          covering the piece itself. */}
      <View>
        <ProductVisual product={product} finish={activeFinish} height={320} radius={20} showBadge />
        <View style={styles.photoControls}>
          <IconButton
            accessibilityLabel="Back"
            onPress={() => router.back()}
            isDark={shop.darkMode}
            icon={
              <HugeiconsIcon
                icon={ChevronLeftIcon}
                size={20}
                color={shop.darkMode ? libColors.dark.foreground : libColors.light.foreground}
              />
            }
          />
          <View style={styles.photoActions}>
            <HeartButton productId={product.id} />
            <CartButton />
          </View>
        </View>
      </View>

      <View style={styles.titleBlock}>
        <T variant="title">{product.name}</T>
        <View style={styles.metaRow}>
          <HugeiconsIcon icon={StarIcon} size={14} color={accent} fill={accent} />
          <T variant="body" muted>
            {product.rating.toFixed(1)} · {product.reviews} reviews · {product.category}
          </T>
        </View>
        <Price product={product} variant="heading" />
        <T variant="body" style={styles.description}>
          {product.description}
        </T>
      </View>

      {/* Finish selector — tone swatches. The library ships no swatch /
          colour selector, so these are a small template-local composition. */}
      <View>
        <SectionTitle>Finish · {activeFinish}</SectionTitle>
        <View style={styles.swatchRow}>
          {product.finishes.map((f) => {
            const selected = activeFinish === f.name;
            return (
              <Pressable
                key={f.name}
                onPress={() => setFinish(f.name)}
                accessibilityRole="button"
                accessibilityLabel={`Finish ${f.name}`}
                accessibilityState={{ selected }}
                style={[
                  styles.swatchRing,
                  { borderColor: selected ? accent : "transparent" },
                ]}
              >
                <View style={[styles.swatch, { backgroundColor: f.tone }]} />
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* Quantity + add to cart */}
      <View style={styles.buyRow}>
        <View>
          <SectionTitle>Quantity</SectionTitle>
          <Stepper
            value={qty}
            onValueChange={setQty}
            min={1}
            max={12}
            accessibilityLabel="Quantity"
            isDark={shop.darkMode}
          />
        </View>
        <Button
          isDark={shop.darkMode}
          accessibilityLabel={`Add ${qty} ${product.name} to cart`}
          variant="filled"
          size="lg"
          tint={accent}
          onPress={addToCart}
          style={styles.addButton}
        >{`Add to cart · ${money(product.price * qty)}`}</Button>
      </View>

      {/* Details accordion */}
      <View>
        <SectionTitle>Details</SectionTitle>
        <Accordion
          isDark={shop.darkMode}
          multiple
          defaultOpenSections={[product.details[0].label]}
          sections={product.details.map((d) => ({
            value: d.label,
            title: d.label,
            content: (
              <T variant="body" muted>
                {d.body}
              </T>
            ),
          }))}
        />
      </View>

      {/* Related products */}
      {related.length > 0 ? (
        <View>
          <SectionTitle>More {product.category.toLowerCase()}</SectionTitle>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.relatedRow}
          >
            {related.map((p) => (
              <ProductTile key={p.id} product={p} width={168} />
            ))}
          </ScrollView>
        </View>
      ) : null}

      <Toast
        visible={toast}
        message={`Added ${qty} × ${product.name} (${activeFinish}) to your cart`}
        onDismiss={() => setToast(false)}
        isDark={shop.darkMode}
        edge="bottom"
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: {
    paddingHorizontal: 24,
    paddingTop: 56,
    paddingBottom: 28,
    gap: 28,
  },
  missing: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    padding: 24,
  },
  missingButton: { marginTop: 8 },
  photoControls: {
    position: "absolute",
    top: 12,
    left: 12,
    right: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  photoActions: { flexDirection: "row", alignItems: "center", gap: 4 },
  titleBlock: { gap: 8 },
  metaRow: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 2 },
  description: { marginTop: 8, lineHeight: 22 },
  swatchRow: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  swatchRing: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  swatch: { width: 28, height: 28, borderRadius: 14 },
  buyRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 16,
  },
  addButton: { flex: 1 },
  relatedRow: { gap: 16, paddingRight: 4 },
});
