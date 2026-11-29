import React from "react";
import { StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { Card, colors } from "glacia-native";
import { HugeiconsIcon } from "@hugeicons/react-native";
import ChevronRightIcon from "@hugeicons/core-free-icons/ChevronRightIcon";

import { STAGES, useFleet } from "../state";
import {
  Figure,
  JobRow,
  RestaurantTile,
  Ruled,
  Screen,
  SectionTitle,
  T,
  money,
} from "../ui";

export default function JobsScreen() {
  const fleet = useFleet();
  const active = fleet.activeJob;
  const finished = fleet.jobs;

  return (
    <Screen belowTabBar title="Jobs" subtitle="Everything on today's shift">
      {active ? (
        <View>
          <SectionTitle>In progress</SectionTitle>
          <Card
            isDark={fleet.darkMode}
            padding={16}
            onPress={() => router.push("/templates/food-fleet/active")}
            accessibilityLabel="Open active delivery"
          >
            <View style={styles.activeHead}>
              <RestaurantTile name={active.restaurant} colors={active.colors} />
              <View style={styles.flex}>
                <T variant="body">{active.restaurant}</T>
                <T variant="caption" muted>
                  Step {fleet.stage + 1} of {STAGES.length} · {STAGES[fleet.stage]}
                </T>
              </View>
              <Figure variant="heading">{money(active.payout)}</Figure>
              <HugeiconsIcon
                icon={ChevronRightIcon}
                size={20}
                color={colors[fleet.darkMode ? "dark" : "light"].muted}
              />
            </View>
          </Card>
        </View>
      ) : null}

      <View>
        <SectionTitle>Finished today</SectionTitle>
        {finished.length ? (
          <Ruled>
            {finished.map((job) => (
              <JobRow
                key={job.id}
                job={job}
                onPress={
                  job.status === "completed"
                    ? () => router.push(`/templates/food-fleet/job/${job.id}`)
                    : undefined
                }
              />
            ))}
          </Ruled>
        ) : (
          <T variant="body" muted style={styles.empty}>
            No finished jobs yet — accept an offer from Home
          </T>
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  activeHead: { flexDirection: "row", alignItems: "center", gap: 12 },
  empty: { paddingVertical: 8, paddingHorizontal: 8 },
});
