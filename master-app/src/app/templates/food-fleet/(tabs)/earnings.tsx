import React from "react";
import { StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { Button } from "glacia-native";
import { HugeiconsIcon } from "@hugeicons/react-native";
import CheckmarkCircle01Icon from "@hugeicons/core-free-icons/CheckmarkCircle01Icon";

import { useFleet } from "../state";
import {
  Figure,
  NavRow,
  RowSeparator,
  Screen,
  SectionTitle,
  T,
  accentColor,
  chromeColors,
  money,
} from "../ui";

export default function EarningsScreen() {
  const fleet = useFleet();
  const week = fleet.week;
  const max = Math.max(...week.map((d) => d.amount), 1);
  const weekTotal = week.reduce((s, d) => s + d.amount, 0);
  const weekJobs = week.reduce((s, d) => s + d.jobs, 0);
  const balance = fleet.todayEarnings;
  const chrome = chromeColors(fleet.backdrop);
  const barNeutral = fleet.backdrop === "light" ? "#cfc8b8" : "#3a3a3e";
  const accent = accentColor(fleet.backdrop);

  return (
    <Screen belowTabBar title="Earnings" subtitle="This week, day by day">
      {/* The payout — the first thing on the screen, as an open figure.
          The balance is today's earnings; the button is the one action. */}
      <View>
        <T variant="label" muted>
          Available to cash out (today)
        </T>
        <Figure variant="title" style={styles.balance}>
          {money(balance)}
        </Figure>
        {fleet.cashedOut ? (
          <View style={styles.cashRow}>
            <HugeiconsIcon icon={CheckmarkCircle01Icon} size={18} color={accent} />
            <View style={styles.flex}>
              <T variant="body">Cash out requested</T>
              <T variant="caption" muted>
                Demo cash out — no money moves
              </T>
            </View>
          </View>
        ) : (
          <Button
            isDark={fleet.darkMode}
            accessibilityLabel="Cash out today's earnings"
            variant="filled"
            tint={accent}
            disabled={balance <= 0}
            onPress={fleet.cashOut}
          >{`Cash out ${money(balance)}`}</Button>
        )}
      </View>

      {/* Week bars — plain Views on the background; glacia-native has no
          charts. One accent (today), the rest neutral steps. */}
      <View>
        <SectionTitle>Last 7 days</SectionTitle>
        <View style={styles.bars}>
          {week.map((d) => (
            <View key={d.day} style={styles.barCol}>
              <Figure variant="caption" muted>
                {/* Axis tick: whole dollars — the exact figure is the
                    week total below; cents would collide in mono. */}
                ${Math.round(d.amount)}
              </Figure>
              <View style={[styles.barTrack, { backgroundColor: chrome.fill }]}>
                <View
                  style={[
                    styles.barFill,
                    {
                      height: `${Math.max(6, (d.amount / max) * 100)}%`,
                      backgroundColor:
                        d.day === "Today" ? accent : barNeutral,
                    },
                  ]}
                />
              </View>
              <T variant="caption" muted>
                {d.day}
              </T>
              <T variant="caption" muted>
                {d.jobs} jobs
              </T>
            </View>
          ))}
        </View>
        <RowSeparator />
        <View style={styles.weekTotal}>
          <T variant="body" muted>
            Week total · {weekJobs} jobs
          </T>
          <Figure variant="heading">{money(weekTotal)}</Figure>
        </View>
      </View>

      {/* Ratings shortcut — a plain row, not a card. */}
      <View>
        <SectionTitle>Your rating</SectionTitle>
        <NavRow
          title={`${fleet.averageRating.toFixed(1)} average rating`}
          description={`${fleet.ratings.length} recent customer ratings`}
          onPress={() => router.push("/templates/food-fleet/ratings")}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  balance: { fontSize: 40, lineHeight: 44, marginTop: 4, marginBottom: 16 },
  cashRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  bars: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 8,
    height: 172,
  },
  barCol: { flex: 1, alignItems: "center", gap: 4, height: "100%" },
  barTrack: {
    flex: 1,
    width: "72%",
    justifyContent: "flex-end",
    borderRadius: 8,
    overflow: "hidden",
  },
  barFill: { width: "100%", borderRadius: 8 },
  weekTotal: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 12,
  },
});
