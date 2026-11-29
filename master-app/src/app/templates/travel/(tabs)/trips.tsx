import React, { useMemo, useState } from "react";
import { StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { Button, SegmentedControl } from "glacia-native";
import Calendar03Icon from "@hugeicons/core-free-icons/Calendar03Icon";

import {
  dateForOffset,
  formatShortDate,
  useTravel,
  type Booking,
} from "../state";
import { accent, EmptyState, Figure, Plate, Screen, SERIF, StatusBadge, T } from "../ui";

const FILTERS = ["Upcoming", "Past", "Cancelled"];

export default function TripsScreen() {
  const { bookings, darkMode } = useTravel();
  const [filter, setFilter] = useState(0);

  const visible = useMemo(() => {
    const status = filter === 0 ? "upcoming" : filter === 1 ? "past" : "cancelled";
    return bookings
      .filter((b) => b.status === status)
      .sort((a, b) => a.checkInOffset - b.checkInOffset);
  }, [bookings, filter]);

  return (
    <Screen belowTabBar title="Trips">
      <SegmentedControl
        isDark={darkMode}
        segments={FILTERS}
        selectedIndex={filter}
        onChange={setFilter}
        accessibilityLabel="Filter trips by status"
      />

      {visible.length === 0 ? (
        <EmptyState
          icon={Calendar03Icon}
          title={
            filter === 0
              ? "No trips coming up"
              : filter === 1
                ? "No past trips yet"
                : "No cancelled trips"
          }
          body={
            filter === 0
              ? "When you book a stay, it will show up here with everything you need for the trip."
              : "Trips you finish or cancel will be filed here."
          }
          action={
            filter === 0 ? (
              <Button
                isDark={darkMode}
                variant="filled"
                tint={accent(darkMode)}
                accessibilityLabel="Explore stays"
                onPress={() => router.push("/templates/travel/(tabs)")}
              >
                Explore stays
              </Button>
            ) : undefined
          }
        />
      ) : (
        <View style={styles.list}>
          {visible.map((booking) => (
            <TripCard key={booking.id} booking={booking} />
          ))}
        </View>
      )}
    </Screen>
  );
}

/** A trip as an open entry: the stay photograph, then the booking facts
 *  in plain rows on the backdrop — not a card of cards. */
function TripCard({ booking }: { booking: Booking }) {
  const { stayById, destinationById, price, darkMode } = useTravel();
  const stay = stayById(booking.stayId);
  if (!stay) return null;
  const dest = destinationById(stay.destinationId);
  const checkIn = dateForOffset(booking.checkInOffset);
  const checkOut = dateForOffset(booking.checkInOffset + booking.nights);

  return (
    <View>
      <Plate
        colors={stay.colors}
        label={dest?.city ?? "Wayfare"}
        height={180}
        radius={16}
        fontSize={28}
        image={stay.image}
      />
      <View style={styles.meta}>
        <View style={styles.titleRow}>
          <T variant="body" style={[styles.flex, styles.placeName]} numberOfLines={1}>
            {dest?.city}, {dest?.country}
          </T>
          <StatusBadge status={booking.status} />
        </View>
        <T variant="caption" muted numberOfLines={1}>
          {stay.title}
        </T>
        <Figure variant="caption">
          {formatShortDate(checkIn)} – {formatShortDate(checkOut)}
        </Figure>
        <T variant="caption" muted>
          {booking.nights} nights · {booking.guests} guests ·{" "}
          <Figure variant="caption">{price(booking.totalUSD)}</Figure> · Ref{" "}
          <Figure variant="caption">{booking.ref}</Figure>
        </T>
        <Button
          isDark={darkMode}
          accessibilityLabel={`Trip to ${dest?.city}: ${stay.title}`}
          onPress={() => router.push(`/templates/travel/trip/${booking.id}`)}
        >
          View trip
        </Button>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  list: { gap: 24 },
  meta: { paddingTop: 12, gap: 4 },
  titleRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  placeName: { fontFamily: SERIF },
});
