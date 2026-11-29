import React from "react";
import { StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { Avatar, Badge, Button, Chip, Progress, Stepper, Switch, colors } from "glacia-native";
import { HugeiconsIcon } from "@hugeicons/react-native";
import BodyWeightIcon from "@hugeicons/core-free-icons/BodyWeightIcon";
import DropletIcon from "@hugeicons/core-free-icons/DropletIcon";
import FootprintsIcon from "@hugeicons/core-free-icons/FootprintsIcon";
import Moon02Icon from "@hugeicons/core-free-icons/Moon02Icon";

import { useHealth } from "../state";
import { MOOD_LABELS, USER_IMAGE, todayKey } from "../data";
import {
  accentColor,
  Figure,
  ListCard,
  RowSeparator,
  Screen,
  SectionTitle,
  T,
} from "../ui";

function pct(value: number, goal: number): number {
  if (goal <= 0) return 0;
  return Math.min(100, Math.round((value / goal) * 100));
}

/** One metric as an open row: icon + label + figure/control, with a thin
 *  goal-progress rule underneath. No card of its own — the rows share a
 *  single list, so no metric competes with the hero above it. */
function MetricRow({
  icon,
  label,
  sub,
  right,
  progress,
}: {
  icon: React.ReactNode;
  label: string;
  sub: string;
  right?: React.ReactNode;
  progress?: number;
}) {
  const app = useHealth();
  return (
    <View style={styles.metricRow}>
      <View style={styles.metricHead}>
        <View style={styles.metricIcon}>{icon}</View>
        <View style={styles.flex1}>
          <T variant="body">{label}</T>
          <T variant="caption" muted style={styles.metricSub}>
            {sub}
          </T>
        </View>
        {right}
      </View>
      {progress !== undefined ? (
        <Progress
          value={progress}
          tint={accentColor(app.backdrop)}
          accessibilityLabel={`${label} progress`}
          isDark={app.darkMode}
          style={styles.metricBar}
        />
      ) : null}
    </View>
  );
}

export default function TodayScreen() {
  const app = useHealth();
  const muted = colors[app.darkMode ? "dark" : "light"].muted;
  const today = todayKey();

  const steps = app.dayTotal("steps", today);
  const water = app.dayTotal("water", today);
  const sleep = app.dayLatest("sleep", today);
  const mood = app.dayLatest("mood", today);
  const weight = app.latestWeight();
  const weightEntries = app.entries.filter((e) => e.metric === "weight");
  const weightDelta =
    weight !== undefined && weightEntries.length >= 2
      ? weight - weightEntries[0].value
      : undefined;

  const habitsDone = app.habits.filter((h) => app.checkedOn(h.id, today)).length;

  return (
    <Screen belowTabBar
      title="Today"
      subtitle="Today's log — sample data, typed in by hand"
    >
      {/* Quick actions */}
      <View style={styles.actions}>
        <Button
          isDark={app.darkMode}
          accessibilityLabel="Open the log screen"
          variant="filled"
          tint={accentColor(app.backdrop)}
          onPress={() => router.push("/templates/health/log")}
          style={styles.actionBtn}
        >
          Log entry
        </Button>
        {/* The ghost Button drops `style` (library GhostButton takes none),
            so the flex:1 that should make History as wide as Log entry is
            lost and History squeezes to content size. The wrapper View
            carries the flex instead. */}
        <View style={styles.actionBtn}>
          <Button
            isDark={app.darkMode}
            accessibilityLabel="Open history"
            variant="ghost"
            onPress={() => router.push("/templates/health/history")}
          >
            History
          </Button>
        </View>
      </View>

      {/* Steps — the day's headline figure, open, not a card. */}
      <View style={styles.hero}>
        <View style={styles.heroLabel}>
          <HugeiconsIcon icon={FootprintsIcon} size={20} color={muted} />
          <T variant="label" muted>
            Steps
          </T>
        </View>
        <Figure variant="title" style={styles.heroFigure}>
          {steps.toLocaleString("en-US")}
        </Figure>
        <T variant="caption" muted>
          of {app.goals.steps.toLocaleString("en-US")} goal
        </T>
        <Progress
          value={pct(steps, app.goals.steps)}
          tint={accentColor(app.backdrop)}
          accessibilityLabel="Steps progress"
          isDark={app.darkMode}
          style={styles.heroBar}
        />
        <View style={styles.quickAdds}>
          {[250, 500, 1000].map((n) => (
            <Chip
              key={n}
              label={`+${n}`}
              onPress={() => app.addEntry("steps", n)}
              isDark={app.darkMode}
            />
          ))}
        </View>
      </View>

      {/* The rest of today, as quiet rows in one list. */}
      <ListCard>
        <MetricRow
          icon={<HugeiconsIcon icon={DropletIcon} size={20} color={muted} />}
          label="Water"
          sub={`${water} glasses · of ${app.goals.water} goal`}
          progress={pct(water, app.goals.water)}
          right={
            <Stepper
              value={water}
              min={0}
              onValueChange={(v) => app.setDayTotal("water", today, v)}
              accessibilityLabel="Glasses of water"
              isDark={app.darkMode}
            />
          }
        />
        <RowSeparator />
        <MetricRow
          icon={<HugeiconsIcon icon={Moon02Icon} size={20} color={muted} />}
          label="Sleep"
          sub={
            sleep !== undefined
              ? `last night · goal ${app.goals.sleep} h`
              : "not logged yet"
          }
          progress={pct(sleep ?? 0, app.goals.sleep)}
          right={
            <Figure variant="body">
              {sleep !== undefined ? `${sleep} h` : "—"}
            </Figure>
          }
        />
        <RowSeparator />
        <MetricRow
          icon={<HugeiconsIcon icon={BodyWeightIcon} size={20} color={muted} />}
          label="Weight"
          sub={
            weightDelta !== undefined
              ? `${weightDelta <= 0 ? "−" : "+"}${Math.abs(weightDelta).toFixed(1)} kg · target ${app.goals.weight} kg`
              : `target ${app.goals.weight} kg`
          }
          progress={
            weight !== undefined
              ? pct(Math.max(0, app.goals.weight + 5 - weight), 5)
              : 0
          }
          right={
            <Figure variant="body">
              {weight !== undefined ? `${weight.toFixed(1)} kg` : "—"}
            </Figure>
          }
        />
        <RowSeparator />
        <MetricRow
          icon={
            <View style={styles.moodIconSpacer} />
          }
          label="Mood"
          sub={
            mood !== undefined
              ? `Feeling ${MOOD_LABELS[mood].toLowerCase()} today`
              : "Not logged yet today"
          }
          right={
            <Button
              isDark={app.darkMode}
              accessibilityLabel="Log mood"
              variant="ghost"
              onPress={() => router.push("/templates/health/log")}
            >
              {mood !== undefined ? "Change" : "Log"}
            </Button>
          }
        />
      </ListCard>

      {/* Habits preview */}
      <View>
        <SectionTitle>Today's habits</SectionTitle>
        <ListCard>
          {app.habits.map((habit, i) => (
            <React.Fragment key={habit.id}>
              {i > 0 ? <RowSeparator /> : null}
              <View style={styles.habitRow}>
                <View style={styles.flex1}>
                  <T variant="body">{habit.name}</T>
                  <T variant="caption" muted style={styles.moodSub}>
                    {app.streakOf(habit.id)} day streak · {habit.weeklyTarget}× a week
                  </T>
                </View>
                {app.checkedOn(habit.id, today) ? (
                  <Badge tone="muted" isDark={app.darkMode}>
                    Done
                  </Badge>
                ) : null}
                <Switch
                  value={app.checkedOn(habit.id, today)}
                  onValueChange={() => app.toggleCheck(habit.id, today)}
                  accessibilityLabel={`Mark ${habit.name} done today`}
                  isDark={app.darkMode}
                />
              </View>
            </React.Fragment>
          ))}
        </ListCard>
        <T variant="caption" muted style={styles.habitsNote}>
          {habitsDone} of {app.habits.length} done today · see the Habits tab for
          the full week
        </T>
      </View>

      {/* Profile strip */}
      <View style={styles.profileStrip}>
        <Avatar name={app.userName} size="md" isDark={app.darkMode} source={USER_IMAGE} />
        <View style={styles.flex1}>
          <T variant="body">{app.userName}</T>
          <T variant="caption" muted>
            Tracking since November · sample data only
          </T>
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex1: { flex: 1 },
  actions: {
    flexDirection: "row",
    gap: 12,
  },
  actionBtn: { flex: 1 },
  hero: {
    paddingHorizontal: 4,
    gap: 4,
  },
  heroLabel: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  heroFigure: {
    fontSize: 44,
    lineHeight: 48,
    marginTop: 8,
  },
  heroBar: { marginTop: 12 },
  quickAdds: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 12,
  },
  metricRow: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  metricHead: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  metricIcon: {
    width: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  moodIconSpacer: {
    width: 20,
  },
  metricSub: { marginTop: 2 },
  metricBar: { marginTop: 10 },
  moodSub: { marginTop: 2 },
  habitRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 16,
    gap: 12,
  },
  habitsNote: {
    marginTop: 8,
    marginLeft: 4,
  },
  profileStrip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 4,
  },
});
