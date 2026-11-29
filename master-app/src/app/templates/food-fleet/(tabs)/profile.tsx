import React, { useState } from "react";
import { StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { Avatar, Button, Card, Field, Input, Select, Switch } from "glacia-native";
import { HugeiconsIcon } from "@hugeicons/react-native";
import CheckmarkCircle01Icon from "@hugeicons/core-free-icons/CheckmarkCircle01Icon";

import { USER_IMAGE, VEHICLES } from "../data";
import { useFleet } from "../state";
import {
  BackdropControl,
  Dot,
  NavRow,
  Ruled,
  Screen,
  SectionTitle,
  SettingRow,
  T,
  accentColor,
} from "../ui";

export default function ProfileScreen() {
  const fleet = useFleet();
  const [saved, setSaved] = useState(false);
  const accent = accentColor(fleet.backdrop);

  const save = () => setSaved(true);
  const edit = (fn: (v: string) => void) => (v: string) => {
    fn(v);
    setSaved(false);
  };

  return (
    <Screen belowTabBar title="Profile" subtitle="Rider details and app settings">
      {/* Identity — photo, name, rating, and a status dot for availability.
          No badge: the dot + word carry the state. */}
      <View style={styles.header}>
        <Avatar name={fleet.riderName || "Rider"} size="lg" isDark={fleet.darkMode} source={USER_IMAGE} />
        <View style={styles.headerText}>
          <T variant="heading">{fleet.riderName}</T>
          <T variant="caption" muted>
            Courier · {fleet.averageRating.toFixed(1)} average rating
          </T>
          <View style={styles.statusLine}>
            <Dot
              color={
                fleet.online ? accent : "rgba(127,127,127,0.6)"
              }
            />
            <T variant="caption" muted>
              {fleet.online ? "Online" : "Offline"}
            </T>
          </View>
        </View>
      </View>

      {/* Editable profile form — fields grouped by proximity, the save
          action below them. */}
      <View>
        <SectionTitle>Rider details</SectionTitle>
        <View style={styles.form}>
          <Field label="Full name" isDark={fleet.darkMode}>
            <Input
              value={fleet.riderName}
              onChangeText={edit(fleet.setRiderName)}
              placeholder="Your name"
              accessibilityLabel="Full name"
              isDark={fleet.darkMode}
            />
          </Field>
          <Field label="Phone" isDark={fleet.darkMode}>
            <Input
              value={fleet.riderPhone}
              onChangeText={edit(fleet.setRiderPhone)}
              placeholder="+1 555 000 0000"
              keyboardType="phone-pad"
              accessibilityLabel="Phone"
              isDark={fleet.darkMode}
            />
          </Field>
          <Field label="Vehicle" isDark={fleet.darkMode}>
            <Select
              value={fleet.vehicle}
              onValueChange={(v) => {
                fleet.setVehicle(v);
                setSaved(false);
              }}
              options={VEHICLES}
              accessibilityLabel="Vehicle"
              isDark={fleet.darkMode}
            />
          </Field>
        </View>
        <Button
          isDark={fleet.darkMode}
          accessibilityLabel="Save rider details"
          variant="filled"
          tint={accent}
          disabled={!fleet.riderName.trim() || !fleet.riderPhone.trim()}
          onPress={save}
        >
          Save details
        </Button>
        {saved ? (
          <View style={styles.savedRow}>
            <HugeiconsIcon icon={CheckmarkCircle01Icon} size={16} color={accent} />
            <T variant="caption" muted>
              Saved
            </T>
          </View>
        ) : null}
      </View>

      {/* Availability + app settings — a ruled list, Settings-style. */}
      <View>
        <SectionTitle>Settings</SectionTitle>
        <Ruled>
          <SettingRow title="Available for offers">
            <Switch
              isDark={fleet.darkMode}
              value={fleet.online}
              onValueChange={fleet.setOnline}
              accessibilityLabel="Available for offers"
            />
          </SettingRow>
          <SettingRow
            title="New offer alerts"
            description="A buzz when a new job arrives"
          >
            <Switch
              isDark={fleet.darkMode}
              value={fleet.notifyOffers}
              onValueChange={fleet.setNotifyOffers}
              accessibilityLabel="New offer alerts"
            />
          </SettingRow>
          <SettingRow
            title="Payout alerts"
            description="When a cash out is sent"
          >
            <Switch
              isDark={fleet.darkMode}
              value={fleet.notifyPayouts}
              onValueChange={fleet.setNotifyPayouts}
              accessibilityLabel="Payout alerts"
            />
          </SettingRow>
        </Ruled>
      </View>

      {/* The three backgrounds */}
      <View>
        <SectionTitle>Background</SectionTitle>
        <Card isDark={fleet.darkMode} padding={16}>
          <BackdropControl />
          <T variant="caption" muted style={styles.backdropNote}>
            Dark, broken white, or the palm photo behind the glass
          </T>
        </Card>
      </View>

      {/* Ratings shortcut — a plain row. */}
      <View>
        <SectionTitle>More</SectionTitle>
        <NavRow
          title="Customer ratings"
          description="See what customers said about you"
          detail={fleet.averageRating.toFixed(1)}
          onPress={() => router.push("/templates/food-fleet/ratings")}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: "row", alignItems: "center", gap: 16 },
  headerText: { flex: 1 },
  statusLine: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 4,
  },
  form: { gap: 16 },
  savedRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 12,
  },
  backdropNote: { marginTop: 12 },
});
