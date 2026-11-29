import React from "react";
import { StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { Button } from "glacia-native";

import { useFleet } from "./state";
import { Figure, Ruled, Screen, SectionTitle, Stars, T } from "./ui";

export default function RatingsScreen() {
  const fleet = useFleet();
  const fiveStar = fleet.ratings.filter((r) => r.stars === 5).length;

  return (
    <Screen title="Ratings" subtitle="What customers said about you">
      {/* The average, as an open hero — a big mono figure, the stars,
          and the count. No card around a single number. */}
      <View style={styles.summary}>
        <Figure variant="title" style={styles.average}>
          {fleet.averageRating.toFixed(1)}
        </Figure>
        <Stars count={Math.round(fleet.averageRating)} size={20} />
        <T variant="caption" muted>
          {fleet.ratings.length} recent ratings · {fiveStar} of them five stars
        </T>
      </View>

      <View>
        <SectionTitle>Recent ratings</SectionTitle>
        <Ruled>
          {fleet.ratings.map((r) => (
            <View key={r.id} style={styles.row}>
              <Stars count={r.stars} />
              <T variant="body" style={styles.comment}>
                {r.comment}
              </T>
              <T variant="caption" muted>
                {r.source} · {r.when}
              </T>
            </View>
          ))}
        </Ruled>
      </View>

      <Button
        isDark={fleet.darkMode}
        accessibilityLabel="Back"
        variant="ghost"
        onPress={() => router.back()}
      >
        Back
      </Button>
    </Screen>
  );
}

const styles = StyleSheet.create({
  summary: { alignItems: "center", gap: 8 },
  average: { fontSize: 40, lineHeight: 44 },
  row: { paddingVertical: 12, paddingHorizontal: 16, gap: 4 },
  comment: { marginTop: 4 },
});
