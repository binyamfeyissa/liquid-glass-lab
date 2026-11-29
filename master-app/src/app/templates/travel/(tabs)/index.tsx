import React from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import {
  colors,
  Avatar, Button
} from "glacia-native";
import { HugeiconsIcon } from "@hugeicons/react-native";
import Search01Icon from "@hugeicons/core-free-icons/Search01Icon";
import { useTravel } from "../state";
import { accent, Figure, Plate, Rating, RowSeparator, Screen, SectionTitle, SERIF, StayCard, T } from "../ui";

export default function ExploreScreen() {
  const { userName, userImage, destinations, stays, price, darkMode } = useTravel();
  const featured = [...destinations].sort((a, b) => b.rating - a.rating)[0];
  const trending = [...destinations].sort((a, b) => b.rating - a.rating).slice(0, 4);
  const popular = [...stays].sort((a, b) => b.reviewsCount - a.reviewsCount).slice(0, 4);

  return (
    <Screen belowTabBar title="Explore" subtitle="Twelve stays across six destinations">
      {/* Featured destination — one full-bleed photograph is the cover. */}
      {featured ? (
        <View>
          <Pressable
            onPress={() => router.push({ pathname: "/templates/travel/search", params: { q: featured.city } })}
            accessibilityRole="button"
            accessibilityLabel={`Featured destination: ${featured.city}, ${featured.country}`}
            style={({ pressed }) => [pressed && { opacity: 0.9 }]}
          >
            <Plate colors={featured.colors} label={featured.city} height={280} radius={20} fontSize={34} image={featured.image} />
          </Pressable>
          <View style={styles.heroMeta}>
            <T variant="caption" muted>
              {featured.country} · {featured.tagline}
            </T>
            <View style={styles.heroRow}>
              <Rating value={featured.rating} />
              <Figure variant="body">from {price(featured.priceFrom)}</Figure>
              <T variant="caption" muted>
                {" "}
                / night
              </T>
            </View>
            <Button
              isDark={darkMode}
              variant="filled"
              tint={accent(darkMode)}
              accessibilityLabel={`Explore ${featured.city}`}
              onPress={() => router.push({ pathname: "/templates/travel/search", params: { q: featured.city } })}
            >
              Explore {featured.city}
            </Button>
          </View>
        </View>
      ) : null}

      {/* Search entry — an open row with a hairline, not a card. */}
      <Pressable
        onPress={() => router.push("/templates/travel/search")}
        accessibilityRole="button"
        accessibilityLabel="Search destinations and stays"
        style={({ pressed }) => [styles.searchRow, pressed && styles.pressed]}
      >
        <HugeiconsIcon icon={Search01Icon} size={18} color={darkMode ? colors.dark.foreground : colors.light.foreground} />
        <View style={styles.searchText}>
          <T variant="body">Search stays</T>
          <T variant="caption" muted>
            City, stay name or travellers
          </T>
        </View>
        <Avatar name={userName} source={userImage} size="sm" isDark={darkMode} />
      </Pressable>

      {/* Destination tiles — open photographs, meta below, no card. */}
      <View>
        <SectionTitle>Destinations</SectionTitle>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.hRow}
        >
          {destinations.map((d) => (
            <Pressable
              key={d.id}
              onPress={() => router.push({ pathname: "/templates/travel/search", params: { q: d.city } })}
              accessibilityRole="button"
              accessibilityLabel={`${d.city}, ${d.country}`}
              style={({ pressed }) => [styles.destTile, pressed && { opacity: 0.85 }]}
            >
              <Plate colors={d.colors} label={d.city} height={160} radius={16} fontSize={28} image={d.image} />
              <View style={styles.destMeta}>
                <T variant="body" style={styles.destCity} numberOfLines={1}>
                  {d.city}
                </T>
                <T variant="caption" muted numberOfLines={1}>
                  {d.tagline}
                </T>
                <View style={styles.destPriceRow}>
                  <T variant="caption" muted>
                    Stays from{" "}
                  </T>
                  <Figure variant="caption">{price(d.priceFrom)}</Figure>
                  <T variant="caption" muted>
                    {" "}
                    / night
                  </T>
                  <View style={styles.flex} />
                  <Rating value={d.rating} />
                </View>
              </View>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      {/* Trending — a ruled list, rank in mono figures. */}
      <View>
        <SectionTitle>Trending this week</SectionTitle>
        <View>
          {trending.map((d, i) => (
            <View key={d.id}>
              {i > 0 ? <RowSeparator inset={0} /> : null}
              <Pressable
                onPress={() => router.push({ pathname: "/templates/travel/search", params: { q: d.city } })}
                accessibilityRole="button"
                accessibilityLabel={`Trending: ${d.city}`}
                style={({ pressed }) => [styles.trendingRow, pressed && styles.pressed]}
              >
                <Figure variant="body" muted style={styles.trendingRank}>
                  {i + 1}
                </Figure>
                <View>
                  <T variant="body">
                    {d.city}, {d.country}
                  </T>
                  <Figure variant="caption" muted>
                    {d.rating.toFixed(2)} · from {price(d.priceFrom)}
                  </Figure>
                </View>
              </Pressable>
            </View>
          ))}
        </View>
      </View>

      {/* Popular stays — open editorial entries. */}
      <View>
        <SectionTitle>Popular stays</SectionTitle>
        <View style={styles.stayList}>
          {popular.map((stay) => (
            <StayCard key={stay.id} stay={stay} />
          ))}
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  heroMeta: { marginTop: 12, gap: 6 },
  heroRow: { flexDirection: "row", alignItems: "baseline", gap: 8 },
  searchRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(127,127,127,0.25)",
  },
  searchText: { flex: 1, gap: 2 },
  hRow: { gap: 16, paddingRight: 8 },
  destTile: { width: 240 },
  destCity: { fontFamily: SERIF, fontWeight: "600" },
  destMeta: { paddingTop: 10, gap: 2 },
  destPriceRow: { flexDirection: "row", alignItems: "baseline", marginTop: 2 },
  trendingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    paddingVertical: 12,
  },
  trendingRank: {
    fontSize: 20,
    width: 28,
    textAlign: "center",
  },
  pressed: { backgroundColor: "rgba(127,127,127,0.14)" },
  stayList: { gap: 24 },
});
