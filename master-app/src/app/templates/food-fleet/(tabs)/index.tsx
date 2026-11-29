import React from "react";
import { StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { Avatar, Button, Card, Switch, colors } from "glacia-native";
import { HugeiconsIcon } from "@hugeicons/react-native";
import CheckmarkCircle01Icon from "@hugeicons/core-free-icons/CheckmarkCircle01Icon";
import ChevronRightIcon from "@hugeicons/core-free-icons/ChevronRightIcon";

import { STAGES, useFleet } from "../state";
import { USER_IMAGE } from "../data";
import {
  Figure,
  RestaurantTile,
  RouteStops,
  RowSeparator,
  Screen,
  SectionTitle,
  T,
  accentColor,
  money,
} from "../ui";

export default function HomeScreen() {
  const fleet = useFleet();
  const offer = fleet.currentOffer;
  const feedDimmed = !fleet.online || !offer;
  const accent = accentColor(fleet.backdrop);
  const vehicle =
    fleet.vehicle.charAt(0).toUpperCase() + fleet.vehicle.slice(1);

  return (
    <Screen belowTabBar title="Today">
      {/* Rider status — the availability control, up front, on the open
          background. The switch is the shift's on/off. */}
      <View style={styles.header}>
        <Avatar name={fleet.riderName} size="md" isDark={fleet.darkMode} source={USER_IMAGE} />
        <View style={styles.flex}>
          <T variant="heading">{fleet.riderName}</T>
          <T variant="caption" muted>
            {fleet.online ? "Online" : "Offline"} · {vehicle}
          </T>
        </View>
        <Switch
          isDark={fleet.darkMode}
          value={fleet.online}
          onValueChange={fleet.setOnline}
          accessibilityLabel="Online"
        />
      </View>

      {/* The shift, answered at a glance: one hero figure for what the
          day has earned, the jobs and distance as a quiet mono strip. */}
      <View>
        <T variant="label" muted>
          Earned today
        </T>
        <Figure variant="title" style={styles.earned}>
          {money(fleet.todayEarnings)}
        </Figure>
        <Figure variant="caption" muted>
          {fleet.todayJobsDone} {fleet.todayJobsDone === 1 ? "job" : "jobs"} ·{" "}
          {fleet.todayDistanceKm.toFixed(1)} km
        </Figure>
      </View>

      {/* Just-delivered confirmation — a quiet inline row, not a card. */}
      {fleet.lastDeliveredId ? (
        <View style={styles.doneRow}>
          <HugeiconsIcon icon={CheckmarkCircle01Icon} size={18} color={accent} />
          <View style={styles.flex}>
            <T variant="body">Delivery complete</T>
            <T variant="caption" muted>
              The payout is in today's earnings
            </T>
          </View>
          <Button
            isDark={fleet.darkMode}
            accessibilityLabel="Dismiss delivery confirmation"
            variant="ghost"
            onPress={fleet.clearLastDelivered}
          >
            Dismiss
          </Button>
        </View>
      ) : null}

      {/* Active job shortcut — the live moment, in glass. */}
      {fleet.activeJob ? (
        <View>
          <SectionTitle>Active delivery</SectionTitle>
          <Card
            isDark={fleet.darkMode}
            padding={16}
            onPress={() => router.push("/templates/food-fleet/active")}
            accessibilityLabel="Open active delivery"
          >
            <View style={styles.offerHead}>
              <RestaurantTile
                name={fleet.activeJob.restaurant}
                colors={fleet.activeJob.colors}
              />
              <View style={styles.flex}>
                <T variant="body">{fleet.activeJob.restaurant}</T>
                <T variant="caption" muted>
                  Step {fleet.stage + 1} of {STAGES.length} · {STAGES[fleet.stage]}
                </T>
              </View>
              <Figure variant="heading">{money(fleet.activeJob.payout)}</Figure>
              <HugeiconsIcon
                icon={ChevronRightIcon}
                size={20}
                color={colors[fleet.darkMode ? "dark" : "light"].muted}
              />
            </View>
          </Card>
        </View>
      ) : null}

      {/* Job feed — the decision moment, in glass. */}
      <View style={{ opacity: fleet.online ? 1 : 0.45 }}>
        <SectionTitle>New offer</SectionTitle>
        {offer ? (
          <Card isDark={fleet.darkMode} padding={16}>
            <View style={styles.offerHead}>
              <RestaurantTile name={offer.restaurant} colors={offer.colors} size={52} />
              <View style={styles.flex}>
                <T variant="heading">{offer.restaurant}</T>
                <T variant="caption" muted>
                  {offer.cuisine}
                </T>
              </View>
              <Figure variant="title">{money(offer.payout)}</Figure>
            </View>
            <RowSeparator />
            <RouteStops
              pickup={{
                title: `Pick up · ${offer.restaurant}`,
                address: offer.pickupAddress,
              }}
              dropoff={{
                title: `Drop off · ${offer.customerName}`,
                address: offer.dropoffAddress,
                meta: `${offer.distanceKm.toFixed(1)} km`,
              }}
            />
            <RowSeparator />
            <T variant="caption" muted style={styles.offerMeta}>
              Order {money(offer.orderTotal)} · {offer.items}
            </T>
            <Button
              isDark={fleet.darkMode}
              accessibilityLabel="View job offer"
              variant="filled"
              tint={accent}
              disabled={!fleet.online}
              onPress={() => router.push("/templates/food-fleet/offer")}
              style={styles.offerButton}
            >
              View offer
            </Button>
          </Card>
        ) : (
          <T variant="body" muted style={styles.emptyFeed}>
            {fleet.activeJob
              ? "Finish the active delivery to see the next offer"
              : "No more offers right now"}
          </T>
        )}
        {feedDimmed && !fleet.online ? (
          <T variant="caption" muted style={styles.offlineNote}>
            Go online to accept offers
          </T>
        ) : null}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  header: { flexDirection: "row", alignItems: "center", gap: 12 },
  earned: { fontSize: 40, lineHeight: 44, marginTop: 4, marginBottom: 4 },
  doneRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  offerHead: { flexDirection: "row", alignItems: "center", gap: 12 },
  offerMeta: { paddingTop: 12 },
  offerButton: { marginTop: 12 },
  emptyFeed: { paddingVertical: 8, paddingHorizontal: 8 },
  offlineNote: { marginTop: 8, marginLeft: 8 },
});
