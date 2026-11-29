import React from "react";
import { StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { Button, Progress, colors } from "glacia-native";
import { HugeiconsIcon } from "@hugeicons/react-native";
import Message02Icon from "@hugeicons/core-free-icons/Message02Icon";

import { STAGES, useFleet } from "./state";
import {
  Dot,
  Figure,
  RestaurantTile,
  RouteStops,
  Screen,
  SectionTitle,
  T,
  accentColor,
  chromeColors,
  money,
} from "./ui";

/** Short stage names for the stepper — the hero names the full stage. */
const SHORT_STAGES = ["Pickup", "Confirm", "Drop-off", "Deliver"];

export default function ActiveScreen() {
  const fleet = useFleet();
  const job = fleet.activeJob;

  if (!job) {
    return (
      <Screen title="Active job" subtitle="No delivery in progress">
        <T variant="body" muted>
          You have no active delivery. Accept an offer from Home and it will
          appear here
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

  const stage = fleet.stage;
  const isLast = stage === STAGES.length - 1;
  const accent = accentColor(fleet.backdrop);
  const chrome = chromeColors(fleet.backdrop);
  const ink = fleet.darkMode ? "#ededed" : "#1f1b16";
  const muted = colors[fleet.darkMode ? "dark" : "light"].muted;

  const finish = () => {
    fleet.advanceStage();
    router.replace("/templates/food-fleet/(tabs)");
  };

  return (
    <Screen title="Active delivery">
      {/* The current stage is the hero: its name large, the step count
          quiet, the bar under it — then a compact stepper of four dots,
          the current one in amber. */}
      <View>
        <T variant="heading" style={styles.stageTitle}>
          {STAGES[stage]}
        </T>
        <Figure variant="caption" muted style={styles.stageCount}>
          Step {stage + 1} of {STAGES.length}
        </Figure>
        <Progress
          value={((stage + 1) / STAGES.length) * 100}
          accessibilityLabel={`Step ${stage + 1} of ${STAGES.length}`}
          isDark={fleet.darkMode}
          tint={accent}
        />
        <View style={styles.stepper}>
          <View style={[styles.stepLine, { backgroundColor: chrome.line }]} />
          <View style={styles.stepRow}>
            {STAGES.map((_, i) => (
              <View key={SHORT_STAGES[i]} style={styles.stepCol}>
                {i < stage ? (
                  <Dot color={ink} size={8} />
                ) : i === stage ? (
                  <Dot color={accent} size={10} />
                ) : (
                  <View style={[styles.stepHollow, { borderColor: muted }]} />
                )}
                <T
                  variant="caption"
                  muted={i > stage}
                  style={{
                    fontSize: 11,
                    textAlign: "center",
                    ...(i === stage
                      ? { color: accent, fontWeight: "600" as const }
                      : null),
                  }}
                >
                  {SHORT_STAGES[i]}
                </T>
              </View>
            ))}
          </View>
        </View>
      </View>

      {/* The route — a composed panel, not a real map. The two stops
          carry the map language: amber pin for pickup, ink pin for
          drop-off, one hairline route between them. */}
      <View>
        <SectionTitle>Route</SectionTitle>
        <View style={[styles.routePanel, { backgroundColor: chrome.bar }]}>
          <RouteStops
            pickup={{
              title: `Pick up · ${job.restaurant}`,
              address: job.pickupAddress,
              meta: job.pickupTime,
            }}
            dropoff={{
              title: `Drop off · ${job.customerName}`,
              address: job.dropoffAddress,
              meta: `${job.distanceKm.toFixed(1)} km`,
            }}
          />
        </View>
      </View>

      {/* Order — the items, the total, and the customer note as its own
          clearly-labelled block. The note is an instruction, not prose. */}
      <View>
        <SectionTitle>Order</SectionTitle>
        <View style={styles.orderHead}>
          <RestaurantTile name={job.restaurant} colors={job.colors} />
          <View style={styles.flex}>
            <T variant="body">{job.items}</T>
            <T variant="caption" muted>
              Order total {money(job.orderTotal)} · pre-paid by customer
            </T>
          </View>
        </View>
        {job.note ? (
          <View style={[styles.noteBlock, { backgroundColor: chrome.fill }]}>
            <HugeiconsIcon icon={Message02Icon} size={16} color={muted} />
            <View style={styles.flex}>
              <T variant="caption" muted>
                Customer note
              </T>
              <T variant="body" style={styles.note}>
                {job.note}
              </T>
            </View>
          </View>
        ) : null}
      </View>

      {/* The one big step button — the primary action, in the accent. */}
      <Button
        isDark={fleet.darkMode}
        accessibilityLabel={STAGES[stage]}
        variant="filled"
        tint={accent}
        size="lg"
        onPress={isLast ? finish : fleet.advanceStage}
      >
        {isLast ? `Confirm delivery · earn ${money(job.payout)}` : STAGES[stage]}
      </Button>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  backButton: { marginTop: 16 },
  stageTitle: { fontSize: 28, lineHeight: 34 },
  stageCount: { marginTop: 4, marginBottom: 12 },
  stepper: { marginTop: 16, position: "relative" },
  stepLine: {
    position: "absolute",
    left: "12.5%",
    right: "12.5%",
    top: 4,
    height: 2,
  },
  stepRow: { flexDirection: "row" },
  stepCol: { flex: 1, alignItems: "center", gap: 8 },
  stepHollow: {
    width: 8,
    height: 8,
    borderRadius: 4,
    borderWidth: 1.5,
  },
  routePanel: {
    borderRadius: 20,
    padding: 20,
  },
  orderHead: { flexDirection: "row", alignItems: "center", gap: 12 },
  noteBlock: {
    flexDirection: "row",
    gap: 12,
    borderRadius: 12,
    padding: 12,
    marginTop: 12,
  },
  note: { marginTop: 2 },
});
