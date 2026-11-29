import React from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { colors } from "glacia-native";
import { HugeiconsIcon } from "@hugeicons/react-native";
import ChevronRightIcon from "@hugeicons/core-free-icons/ChevronRightIcon";
import { AISLES, productsInAisle } from "../data";
import { useBasket } from "../state";
import {
  AisleIcon,
  CartBar,
  Figure,
  Ruled,
  Screen,
  T,
  chromeColors,
} from "../ui";

export default function AislesScreen() {
  const basket = useBasket();
  return (
    <View style={styles.root}>
      <Screen belowTabBar title="Aisles" subtitle="All seven aisles">
        <Ruled>
          {AISLES.map((aisle) => (
            <Pressable
              key={aisle.id}
              onPress={() => router.push(`/templates/grocery/aisle/${aisle.id}`)}
              accessibilityRole="button"
              accessibilityLabel={`${aisle.name}, ${productsInAisle(aisle.id).length} products`}
              style={({ pressed }) => [
                styles.row,
                pressed && {
                  backgroundColor: chromeColors(basket.backdrop).pressed,
                },
              ]}
            >
              <AisleIcon aisle={aisle} />
              <View style={styles.flex}>
                <T variant="body">{aisle.name}</T>
                <T variant="caption" muted style={styles.description}>
                  {aisle.tagline}
                </T>
              </View>
              <Figure variant="caption" muted>
                {productsInAisle(aisle.id).length} items
              </Figure>
              <HugeiconsIcon icon={ChevronRightIcon} size={20} color={colors[basket.darkMode ? "dark" : "light"].muted} />
            </Pressable>
          ))}
        </Ruled>
      </Screen>
      <CartBar aboveTabBar />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  flex: { flex: 1 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 16,
    gap: 12,
    borderRadius: 12,
  },
  description: {
    marginTop: 2,
  },
});
