import React, { useMemo, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { Button, Card, Input, RadioGroup } from "glacia-native";
import { HugeiconsIcon } from "@hugeicons/react-native";
import CreditCardIcon from "@hugeicons/core-free-icons/CreditCardIcon";
import Location01Icon from "@hugeicons/core-free-icons/Location01Icon";
import Navigation01Icon from "@hugeicons/core-free-icons/Navigation01Icon";
import Search01Icon from "@hugeicons/core-free-icons/Search01Icon";

import {
  POPULAR_PLACES,
  RIDE_CLASSES,
  fareFor,
  type Place,
} from "../data";
import { useRide } from "../state";
import {
  Figure,
  IconMark,
  ListCard,
  MapPanel,
  PlaceMark,
  RowSeparator,
  Screen,
  SectionTitle,
  T,
  accentColor,
  inkColor,
  money,
} from "../ui";

function PlaceRow({
  place,
  selected,
  onPress,
}: {
  place: Place;
  selected?: boolean;
  onPress: () => void;
}) {
  const ride = useRide();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Go to ${place.label}, ${place.address}`}
      accessibilityState={{ selected: !!selected }}
      style={({ pressed }) => [
        styles.placeRow,
        selected && {
          backgroundColor:
            ride.backdrop === "light"
              ? "rgba(161,98,7,0.08)"
              : "rgba(245,197,24,0.10)",
        },
        pressed && { opacity: 0.85 },
      ]}
    >
      <PlaceMark place={place} selected={selected} />
      <View style={styles.placeText}>
        <T variant="body" numberOfLines={1}>
          {place.label}
        </T>
        <T variant="caption" muted style={styles.placeSub}>
          {place.address}
        </T>
      </View>
      <Figure variant="caption" muted>
        {place.distanceKm.toFixed(1)} km · {place.durationMin} min
      </Figure>
    </Pressable>
  );
}

export default function HomeScreen() {
  const ride = useRide();
  const [destination, setDestination] = useState<Place | null>(null);
  const [classId, setClassId] = useState(RIDE_CLASSES[0].id);
  const [query, setQuery] = useState("");

  const selectedClass = useMemo(
    () => RIDE_CLASSES.find((c) => c.id === classId) ?? RIDE_CLASSES[0],
    [classId],
  );
  const quote = destination
    ? fareFor(selectedClass, destination.distanceKm, destination.durationMin)
    : null;

  const q = query.trim().toLowerCase();
  const match = (p: Place) =>
    q.length === 0 ||
    p.label.toLowerCase().includes(q) ||
    p.address.toLowerCase().includes(q);
  const savedMatches = ride.savedPlaces.filter(match);
  const popularMatches = POPULAR_PLACES.filter(match);

  return (
    <Screen belowTabBar title="Drift" subtitle="Where to?">
      {/* The map leads: it is the screen, not a card inside it. */}
      <Card isDark={ride.darkMode} padding={0} style={styles.mapCard}>
        <MapPanel
          height={240}
          destinationLabel={destination?.label}
          meta={
            destination
              ? `${destination.distanceKm.toFixed(1)} km · ${destination.durationMin} min`
              : undefined
          }
        />
      </Card>

      {/* Route sheet: pickup and destination as one open route, joined
          by a hairline — the Apple Maps place-sheet shape. */}
      <View style={styles.routeSheet}>
        <View style={styles.routeRow}>
          <IconMark
            icon={
              <HugeiconsIcon
                icon={Navigation01Icon}
                size={20}
                color={inkColor(ride.backdrop)}
              />
            }
          />
          <View style={styles.placeText}>
            <T variant="caption" muted>
              Pickup
            </T>
            <T variant="body">248 Maple St · Current location</T>
          </View>
        </View>
        <View style={styles.routeConnector} />
        <Pressable
          onPress={() => setQuery("")}
          accessibilityRole="button"
          accessibilityLabel={
            destination
              ? `Destination ${destination.label}, ${destination.address}`
              : "Choose a destination below"
          }
          style={({ pressed }) => [styles.routeRow, pressed && { opacity: 0.85 }]}
        >
          <IconMark
            accent={!!destination}
            icon={
              <HugeiconsIcon
                icon={Location01Icon}
                size={20}
                color={
                  destination
                    ? accentColor(ride.backdrop)
                    : ride.darkMode
                      ? "rgba(237,237,237,0.6)"
                      : "rgba(31,27,22,0.55)"
                }
              />
            }
          />
          <View style={styles.placeText}>
            <T variant="caption" muted>
              Destination
            </T>
            <T variant="body" numberOfLines={1}>
              {destination
                ? `${destination.label} · ${destination.address}`
                : "Choose a place below"}
            </T>
          </View>
          {destination ? (
            <Figure variant="heading">{quote ? money(quote.total) : ""}</Figure>
          ) : null}
        </Pressable>
      </View>

      {/* Destination search: filters both place lists below. */}
      <Input
        value={query}
        onChangeText={setQuery}
        placeholder="Search places"
        returnKeyType="search"
        accessibilityLabel="Search destinations"
        isDark={ride.darkMode}
        leading={
          <HugeiconsIcon
            icon={Search01Icon}
            size={18}
            color={ride.darkMode ? "rgba(237,237,237,0.6)" : "rgba(31,27,22,0.55)"}
          />
        }
      />

      <View>
        <SectionTitle>Saved places</SectionTitle>
        {savedMatches.length > 0 ? (
          <ListCard>
            {savedMatches.map((place, i) => (
              <View key={place.id}>
                {i > 0 ? <RowSeparator /> : null}
                <PlaceRow
                  place={place}
                  selected={destination?.id === place.id}
                  onPress={() => setDestination(place)}
                />
              </View>
            ))}
          </ListCard>
        ) : (
          <T variant="body" muted>
            {q ? `No saved places match "${query.trim()}"` : "No saved places yet"}
          </T>
        )}
      </View>

      <View>
        <SectionTitle>Popular nearby</SectionTitle>
        {popularMatches.length > 0 ? (
          <ListCard>
            {popularMatches.map((place, i) => (
              <View key={place.id}>
                {i > 0 ? <RowSeparator /> : null}
                <PlaceRow
                  place={place}
                  selected={destination?.id === place.id}
                  onPress={() => setDestination(place)}
                />
              </View>
            ))}
          </ListCard>
        ) : (
          <T variant="body" muted>
            {`No places match "${query.trim()}"`}
          </T>
        )}
      </View>

      <View>
        <SectionTitle>Choose a ride</SectionTitle>
        <RadioGroup
          accessibilityLabel="Ride class"
          isDark={ride.darkMode}
          value={classId}
          onValueChange={setClassId}
          options={RIDE_CLASSES.map((rc) => {
            const price = destination
              ? fareFor(rc, destination.distanceKm, destination.durationMin).total
              : null;
            return {
              value: rc.id,
              label: rc.name,
              description:
                `${rc.blurb} · ${rc.seats} seats · ${rc.etaMin} min away` +
                (price !== null ? ` · ${money(price)}` : ""),
            };
          })}
        />
      </View>

      <Button
        isDark={ride.darkMode}
        accessibilityLabel={
          destination
            ? `Request ${selectedClass.name} to ${destination.label} for ${quote ? money(quote.total) : ""}`
            : "Request ride — pick a destination first"
        }
        variant="filled"
        size="lg"
        tint={accentColor(ride.backdrop)}
        disabled={!destination}
        onPress={() => {
          if (!destination) return;
          ride.startBooking(destination, classId);
          router.push("/templates/ride/trip");
        }}
      >
        {destination
          ? `Request ${selectedClass.name} · ${quote ? money(quote.total) : ""}`
          : "Pick a destination to ride"}
      </Button>

      {ride.defaultCard ? (
        <View style={styles.payLine}>
          <HugeiconsIcon
            icon={CreditCardIcon}
            size={16}
            color={ride.darkMode ? "rgba(237,237,237,0.6)" : "rgba(31,27,22,0.55)"}
          />
          <T variant="caption" muted>
            {`${ride.defaultCard.brand} ••${ride.defaultCard.last4} · charged when the trip ends`}
          </T>
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  mapCard: {
    overflow: "hidden",
  },
  routeSheet: {
    gap: 0,
  },
  routeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 4,
  },
  routeConnector: {
    width: 1.5,
    height: 14,
    marginLeft: 19,
    backgroundColor: "rgba(127,127,127,0.4)",
  },
  placeRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 16,
    gap: 12,
    borderRadius: 12,
  },
  placeText: { flex: 1 },
  placeSub: { marginTop: 4 },
  payLine: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
});
