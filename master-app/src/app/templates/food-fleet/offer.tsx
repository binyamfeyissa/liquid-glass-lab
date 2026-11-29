import React, { useEffect, useRef, useState } from "react";
import { StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { Button, Card, Progress } from "glacia-native";
import { HugeiconsIcon } from "@hugeicons/react-native";
import Message02Icon from "@hugeicons/core-free-icons/Message02Icon";

import { useFleet } from "./state";
import {
  Figure,
  RestaurantTile,
  RouteStops,
  RowSeparator,
  Screen,
  T,
  accentColor,
  chromeColors,
  money,
} from "./ui";

const OFFER_SECONDS = 30;

export default function OfferScreen() {
  const fleet = useFleet();
  const offer = fleet.currentOffer;
  const [secondsLeft, setSecondsLeft] = useState(OFFER_SECONDS);
  const [expired, setExpired] = useState(false);
  const declinedRef = useRef(false);

  // Reset the countdown whenever a fresh offer lands on this screen.
  useEffect(() => {
    setSecondsLeft(OFFER_SECONDS);
    setExpired(false);
    declinedRef.current = false;
  }, [offer?.id]);

  // Tick once a second; on zero, pass on the offer like a decline.
  useEffect(() => {
    if (!offer) return;
    const t = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          clearInterval(t);
          if (!declinedRef.current) {
            declinedRef.current = true;
            setExpired(true);
            fleet.declineOffer();
          }
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [offer?.id]);

  if (!offer) {
    return (
      <Screen title="Job offer" subtitle="Nothing on the table">
        <T variant="body" muted>
          {expired
            ? "The offer expired. New jobs arrive on Home"
            : "The offer was declined. New jobs arrive on Home"}
        </T>
        <Button
          isDark={fleet.darkMode}
          accessibilityLabel="Back to home"
          variant="ghost"
          onPress={() => router.replace("/templates/food-fleet/(tabs)")}
          style={styles.backButton}
        >
          Back to Home
        </Button>
      </Screen>
    );
  }

  const accent = accentColor(fleet.backdrop);
  const chrome = chromeColors(fleet.backdrop);
  const muted = fleet.darkMode ? "#9b9b9e" : "#5f5a52";

  return (
    <Screen title="Job offer">
      {/* The countdown — the signature figure, in big mono amber over its
          bar, with the consequence stated plainly underneath. */}
      <View>
        <View style={styles.countRow}>
          <Figure
            variant="title"
            style={{
              fontSize: 44,
              lineHeight: 48,
              color: accent,
            }}
          >
            {secondsLeft}s
          </Figure>
          <T variant="body" muted>
            to decide
          </T>
        </View>
        <Progress
          value={(secondsLeft / OFFER_SECONDS) * 100}
          accessibilityLabel="Time left to accept this offer"
          isDark={fleet.darkMode}
          tint={accent}
        />
        <T variant="caption" muted style={styles.countNote}>
          The offer passes to another rider at zero
        </T>
      </View>

      {/* The offer itself — the decision moment, in glass. */}
      <Card isDark={fleet.darkMode} padding={16}>
        <View style={styles.head}>
          <RestaurantTile name={offer.restaurant} colors={offer.colors} size={56} />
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
        <View style={styles.facts}>
          <View style={styles.factRow}>
            <T variant="body" muted>
              Order
            </T>
            <Figure variant="body">{offer.items}</Figure>
          </View>
          <View style={styles.factRow}>
            <T variant="body" muted>
              Distance
            </T>
            <Figure variant="body">{offer.distanceKm.toFixed(1)} km total</Figure>
          </View>
          <View style={styles.factRow}>
            <T variant="body" muted>
              Customer paid
            </T>
            <Figure variant="body">{money(offer.orderTotal)}</Figure>
          </View>
        </View>
        {offer.note ? (
          <View style={[styles.noteBlock, { backgroundColor: chrome.fill }]}>
            <HugeiconsIcon icon={Message02Icon} size={16} color={muted} />
            <View style={styles.flex}>
              <T variant="caption" muted>
                Customer note
              </T>
              <T variant="body" style={styles.note}>
                {offer.note}
              </T>
            </View>
          </View>
        ) : null}
      </Card>

      {/* Accept is the decision; decline is the escape hatch. */}
      <View style={styles.actions}>
        <Button
          isDark={fleet.darkMode}
          accessibilityLabel="Decline this offer"
          variant="ghost"
          onPress={() => {
            declinedRef.current = true;
            fleet.declineOffer();
          }}
          style={styles.decline}
        >
          Decline
        </Button>
        <Button
          isDark={fleet.darkMode}
          accessibilityLabel="Accept this offer"
          variant="filled"
          tint={accent}
          size="lg"
          onPress={() => {
            fleet.acceptOffer();
            router.replace("/templates/food-fleet/active");
          }}
          style={styles.accept}
        >
          {`Accept · earn ${money(offer.payout)}`}
        </Button>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  backButton: { marginTop: 16 },
  countRow: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 8,
    marginBottom: 12,
  },
  countNote: { marginTop: 8, marginLeft: 2 },
  head: { flexDirection: "row", alignItems: "center", gap: 12 },
  facts: { gap: 12, paddingTop: 12 },
  factRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 16,
  },
  noteBlock: {
    flexDirection: "row",
    gap: 12,
    borderRadius: 12,
    padding: 12,
    marginTop: 12,
  },
  note: { marginTop: 2 },
  actions: { flexDirection: "row", gap: 12 },
  decline: { flex: 1 },
  accept: { flex: 2 },
});
