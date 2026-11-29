import React from "react";
import { StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { Button } from "glacia-native";
import FavouriteIcon from "@hugeicons/core-free-icons/FavouriteIcon";

import { useTravel } from "../state";
import { accent, EmptyState, Screen, StayCard } from "../ui";

export default function SavedScreen() {
  const { savedIds, stayById, darkMode } = useTravel();
  const saved = savedIds
    .map((id) => stayById(id))
    .filter((s): s is NonNullable<typeof s> => !!s);

  return (
    <Screen belowTabBar title="Saved">
      {saved.length === 0 ? (
        <EmptyState
          icon={FavouriteIcon}
          title="Nothing saved yet"
          body="Your wishlist is empty. Browse stays and tap the heart to start a shortlist for your next trip."
          action={
            <Button
              isDark={darkMode}
              variant="filled"
              tint={accent(darkMode)}
              accessibilityLabel="Explore stays"
              onPress={() => router.push("/templates/travel/(tabs)")}
            >
              Explore stays
            </Button>
          }
        />
      ) : (
        <View style={styles.list}>
          {saved.map((stay) => (
            <StayCard key={stay.id} stay={stay} />
          ))}
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { gap: 24 },
});
