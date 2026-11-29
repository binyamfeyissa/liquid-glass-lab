import React from "react";
import { StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { Button } from "glacia-native";
import { HugeiconsIcon } from "@hugeicons/react-native";
import Calendar01Icon from "@hugeicons/core-free-icons/Calendar01Icon";

import { PROPERTIES, propertyById } from "../data";
import { useHomes } from "../state";
import {
  EmptyState,
  NavRow,
  PropertyCard,
  Ruled,
  Screen,
  SectionTitle,
  Serif,
  T,
  accentColor,
} from "../ui";

export default function SavedScreen() {
  const { backdrop, darkMode, favourites, viewings, cancelViewing } = useHomes();
  const savedHomes = PROPERTIES.filter((p) => favourites.includes(p.id));

  return (
    <Screen belowTabBar
      title="Saved"
      subtitle="Your favourite homes and the viewings you have booked"
    >
      <View>
        <SectionTitle>Viewings ({viewings.length})</SectionTitle>
        {viewings.length === 0 ? (
          <EmptyState
            title="No viewings booked yet"
            hint="Book a viewing from a home's page and it will show up here"
          />
        ) : (
          <Ruled>
            {viewings.map((v) => {
              const property = propertyById(v.propertyId);
              if (!property) return null;
              return (
                <View key={v.id} style={styles.viewingRow}>
                  <HugeiconsIcon icon={Calendar01Icon} size={18} color={accentColor(backdrop)} />
                  <View style={styles.viewingText}>
                    <Serif variant="body">{property.title}</Serif>
                    <T variant="caption" muted style={styles.viewingDetail}>
                      {v.dayLabel} · {v.time} · for {v.name}
                    </T>
                    <T variant="caption" muted>
                      {property.address} · {property.area}
                    </T>
                  </View>
                  <Button
                    variant="ghost"
                    size="sm"
                    accessibilityLabel={`Cancel viewing of ${property.title}`}
                    isDark={darkMode}
                    onPress={() => cancelViewing(v.id)}
                  >
                    Cancel
                  </Button>
                </View>
              );
            })}
          </Ruled>
        )}
      </View>

      <View>
        <SectionTitle>Favourites ({savedHomes.length})</SectionTitle>
        {savedHomes.length === 0 ? (
          <EmptyState
            title="No favourites yet"
            hint="Tap Save on any home to keep it here"
          />
        ) : (
          <View style={styles.list}>
            {savedHomes.map((p) => (
              <PropertyCard key={p.id} property={p} />
            ))}
          </View>
        )}
      </View>

      <View>
        <SectionTitle>Stay in the loop</SectionTitle>
        <Ruled>
          <NavRow
            title="Search alerts"
            description="Get told when a matching home lists"
            onPress={() => router.push("/templates/homes/alerts")}
          />
        </Ruled>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  viewingRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 4,
    gap: 10,
  },
  viewingText: {
    flex: 1,
  },
  viewingDetail: {
    marginTop: 2,
  },
  list: {
    gap: 16,
  },
});
