import React from "react";
import { StyleSheet, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Button } from "glacia-native";
import { HugeiconsIcon } from "@hugeicons/react-native";
import Message02Icon from "@hugeicons/core-free-icons/Message02Icon";

import { useFleet } from "../state";
import {
  Figure,
  RestaurantTile,
  Ruled,
  Screen,
  SectionTitle,
  SettingRow,
  StatusText,
  T,
  chromeColors,
  money,
} from "../ui";

export default function JobDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const fleet = useFleet();
  const job = fleet.jobs.find((j) => j.id === id);

  if (!job) {
    return (
      <Screen title="Job" subtitle="Not found">
        <T variant="body" muted>
          This job is not on today's list
        </T>
        <Button
          isDark={fleet.darkMode}
          accessibilityLabel="Back to jobs"
          variant="ghost"
          onPress={() => router.replace("/templates/food-fleet/(tabs)/jobs")}
          style={styles.backButton}
        >
          Back to Jobs
        </Button>
      </Screen>
    );
  }

  const chrome = chromeColors(fleet.backdrop);
  const muted = fleet.darkMode ? "#9b9b9e" : "#5f5a52";

  return (
    <Screen title={job.restaurant} subtitle={job.cuisine}>
      {/* Receipt header — the payout is the figure, the status is a dot
          and a word, not a badge. */}
      <View style={styles.head}>
        <RestaurantTile name={job.restaurant} colors={job.colors} size={56} />
        <View style={styles.flex}>
          <Figure variant="heading">{money(job.payout)}</Figure>
          <T variant="caption" muted>
            payout · order {money(job.orderTotal)}
          </T>
        </View>
        <StatusText status={job.status} />
      </View>

      {/* Timeline — the job as a ruled list, times as mono figures. */}
      <View>
        <SectionTitle>Timeline</SectionTitle>
        <Ruled>
          <SettingRow title="Picked up" description={job.pickupAddress}>
            <Figure variant="body">{job.pickupTime ?? "—"}</Figure>
          </SettingRow>
          <SettingRow
            title="Delivered"
            description={`${job.dropoffAddress} (${job.customerName})`}
          >
            <Figure variant="body">{job.deliveredTime ?? "—"}</Figure>
          </SettingRow>
          <SettingRow title="Distance">
            <Figure variant="body">{job.distanceKm.toFixed(1)} km</Figure>
          </SettingRow>
        </Ruled>
      </View>

      {/* Order — the items, and the customer note as its own block. */}
      <View>
        <SectionTitle>Order</SectionTitle>
        <T variant="body">{job.items}</T>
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

      <Button
        isDark={fleet.darkMode}
        accessibilityLabel="Back to jobs"
        variant="ghost"
        onPress={() => router.back()}
      >
        Back to Jobs
      </Button>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  head: { flexDirection: "row", alignItems: "center", gap: 12 },
  noteBlock: {
    flexDirection: "row",
    gap: 12,
    borderRadius: 12,
    padding: 12,
    marginTop: 12,
  },
  note: { marginTop: 2 },
  backButton: { marginTop: 16 },
});
