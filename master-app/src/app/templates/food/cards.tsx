import React from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { colors, Badge, Button } from "glacia-native";
import { HugeiconsIcon } from "@hugeicons/react-native";
import ChevronRightIcon from "@hugeicons/core-free-icons/ChevronRightIcon";
import StarIcon from "@hugeicons/core-free-icons/StarIcon";
import { useFood } from "./state";
import type { MenuItem, Restaurant } from "./data";
import {
  FavouriteButton,
  Meta,
  MONO,
  QuantityStepper,
  RestaurantThumb,
  RestaurantVisual,
  T,
  accentColor,
  money,
} from "./ui";

/** The mono meta text shared by cards and rows: rating · time · fee. */
function metaText(restaurant: Restaurant): string {
  const fee =
    restaurant.deliveryFee === 0
      ? "Free delivery"
      : `${money(restaurant.deliveryFee)} delivery`;
  return `${restaurant.rating.toFixed(1)} · ${restaurant.eta} · ${fee}`;
}

/** Rating star + the mono meta line, as one row. */
function RestaurantMeta({ restaurant }: { restaurant: Restaurant }) {
  const food = useFood();
  const accent = accentColor(food.backdrop);
  return (
    <View style={styles.metaLine}>
      <HugeiconsIcon icon={StarIcon} size={13} color={accent} fill={accent} />
      <Meta>{metaText(restaurant)}</Meta>
    </View>
  );
}

/**
 * Full-width restaurant presentation, used on Home and in Profile
 * favourites. The featured variant is the Home moment: a tall photo, the
 * name at title size, tagline as prose — no Card around it. The regular
 * variant is a photo-led open row: a 96pt photo tile, the name and meta,
 * and the favourite heart as the trailing action. Neither variant hides
 * the photo inside a padded Card.
 */
export function RestaurantCard({
  restaurant,
  featured = false,
}: {
  restaurant: Restaurant;
  featured?: boolean;
}) {
  const go = () => router.push(`/templates/food/restaurant/${restaurant.id}`);
  const label = `${restaurant.name}, ${restaurant.cuisine}`;

  if (featured) {
    return (
      <Pressable
        onPress={go}
        accessibilityRole="button"
        accessibilityLabel={label}
        style={({ pressed }) => [pressed && styles.pressed]}
      >
        <View>
          <RestaurantVisual
            restaurant={restaurant}
            height={200}
            initialSize={72}
            radius={20}
          />
          <View style={styles.heartOverlay}>
            <FavouriteButton restaurantId={restaurant.id} />
          </View>
        </View>
        <View style={styles.heroBody}>
          <T variant="title" numberOfLines={1}>
            {restaurant.name}
          </T>
          <T variant="caption" muted style={styles.cardMeta}>
            {restaurant.cuisine} · {restaurant.reviews.toLocaleString()} reviews
          </T>
          <RestaurantMeta restaurant={restaurant} />
          <T variant="body" style={styles.tagline}>
            {restaurant.tagline}
          </T>
        </View>
      </Pressable>
    );
  }

  return (
    <Pressable
      onPress={go}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <RestaurantThumb restaurant={restaurant} size={96} />
      <View style={styles.flex1}>
        <T variant="heading" numberOfLines={1}>
          {restaurant.name}
        </T>
        <T variant="caption" muted style={styles.cardMeta}>
          {restaurant.cuisine}
        </T>
        <RestaurantMeta restaurant={restaurant} />
      </View>
      <FavouriteButton restaurantId={restaurant.id} />
    </Pressable>
  );
}

/** Compact photo-led restaurant row, used in Search results. */
export function RestaurantRow({ restaurant }: { restaurant: Restaurant }) {
  const { darkMode } = useFood();
  return (
    <Pressable
      onPress={() => router.push(`/templates/food/restaurant/${restaurant.id}`)}
      accessibilityRole="button"
      accessibilityLabel={`${restaurant.name}, ${restaurant.cuisine}`}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <RestaurantThumb restaurant={restaurant} size={64} />
      <View style={styles.flex1}>
        <T variant="body" numberOfLines={1}>
          {restaurant.name}
        </T>
        <T variant="caption" muted style={styles.cardMeta}>
          {restaurant.cuisine}
        </T>
        <RestaurantMeta restaurant={restaurant} />
      </View>
      <HugeiconsIcon icon={ChevronRightIcon} size={20} color={colors[darkMode ? "dark" : "light"].muted} />
    </Pressable>
  );
}

/**
 * One dish on a menu: name, description, price, and either an Add button
 * or — once it is in the cart — a quantity stepper. The price is set in
 * mono with tabular figures, like a line on a receipt. The Add button
 * wears the tomato accent, not the library's blue fill.
 */
export function MenuItemRow({
  restaurant,
  item,
}: {
  restaurant: Restaurant;
  item: MenuItem;
}) {
  const food = useFood();
  const qty = food.qtyOf(item.id);
  return (
    <View style={styles.menuRow}>
      <View style={styles.flex1}>
        <View style={styles.menuTitleRow}>
          <T variant="body" numberOfLines={1} style={styles.flex1}>
            {item.name}
          </T>
          {item.popular ? (
            <Badge tone="muted" isDark={food.darkMode}>
              Popular
            </Badge>
          ) : null}
        </View>
        <T variant="caption" muted style={styles.cardMeta} numberOfLines={2}>
          {item.description}
        </T>
        <T variant="body" style={styles.price}>
          {money(item.price)}
        </T>
      </View>
      <View style={styles.menuControl}>
        {qty === 0 ? (
          <Button
            isDark={food.darkMode}
            accessibilityLabel={`Add ${item.name} to cart`}
            variant="filled"
            size="sm"
            tint={accentColor(food.backdrop)}
            onPress={() => food.addItem(restaurant.id, item)}
          >
            Add
          </Button>
        ) : (
          <QuantityStepper itemId={item.id} small />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex1: { flex: 1 },
  pressed: { opacity: 0.92 },
  heartOverlay: {
    position: "absolute",
    top: 12,
    right: 12,
  },
  heroBody: { paddingTop: 12, gap: 4 },
  tagline: { marginTop: 4 },
  cardMeta: { marginTop: 4 },
  metaLine: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 4,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 12,
  },
  menuRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 12,
  },
  menuTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  price: {
    marginTop: 4,
    fontFamily: MONO,
    fontVariant: ["tabular-nums"],
  },
  menuControl: { flexShrink: 0 },
});
