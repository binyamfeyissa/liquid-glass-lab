import React, { useState } from "react";
import { StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { Avatar, Button, Field, Input, Select, Switch } from "glacia-native";

import { useHomes } from "../state";
import { USER_IMAGE } from "../data";
import {
  BackdropControl,
  NavRow,
  Panel,
  Ruled,
  Screen,
  SectionTitle,
  SettingRow,
  T,
  accentColor,
  errorColor,
} from "../ui";

const BUDGET_OPTIONS = [
  { label: "Up to $250k", value: "250000" },
  { label: "Up to $500k", value: "500000" },
  { label: "Up to $750k", value: "750000" },
  { label: "Up to $1M", value: "1000000" },
  { label: "Over $1M", value: "1500000" },
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ProfileScreen() {
  const homes = useHomes();
  const [name, setName] = useState(homes.profile.name);
  const [email, setEmail] = useState(homes.profile.email);
  const [budget, setBudget] = useState(homes.profile.budget);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const save = () => {
    if (name.trim().length < 2) {
      setError("Please enter your name");
      setSaved(false);
      return;
    }
    if (!EMAIL_RE.test(email.trim())) {
      setError("That email doesn't look right — check it and try again");
      setSaved(false);
      return;
    }
    setError(null);
    homes.setProfile({ name: name.trim(), email: email.trim(), budget });
    setSaved(true);
  };

  return (
    <Screen belowTabBar title="Profile" subtitle="Your buyer details and app settings">
      <View style={styles.header}>
        <Avatar name={homes.profile.name} source={USER_IMAGE} size="lg" isDark={homes.darkMode} />
        <View style={styles.headerText}>
          <T variant="heading">{homes.profile.name}</T>
          <T variant="body" muted>
            {homes.profile.email} · Haven member
          </T>
        </View>
      </View>

      <View>
        <SectionTitle>Buyer profile</SectionTitle>
        <Panel>
          <View style={styles.form}>
            <Field label="Full name" isDark={homes.darkMode}>
              <Input
                value={name}
                onChangeText={(v) => {
                  setName(v);
                  setSaved(false);
                }}
                placeholder="Your name"
                accessibilityLabel="Full name"
                isDark={homes.darkMode}
                autoCapitalize="words"
              />
            </Field>
            <Field
              label="Email"
              error={error && !EMAIL_RE.test(email.trim()) ? error : undefined}
              isDark={homes.darkMode}
            >
              <Input
                value={email}
                onChangeText={(v) => {
                  setEmail(v);
                  setSaved(false);
                }}
                placeholder="you@example.com"
                accessibilityLabel="Email address"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                invalid={!!error && !EMAIL_RE.test(email.trim())}
                isDark={homes.darkMode}
              />
            </Field>
            <Field label="Budget" isDark={homes.darkMode}>
              <Select
                value={budget}
                onValueChange={(v) => {
                  setBudget(v);
                  setSaved(false);
                }}
                options={BUDGET_OPTIONS}
                accessibilityLabel="Buying budget"
                isDark={homes.darkMode}
              />
            </Field>
            {error && EMAIL_RE.test(email.trim()) ? (
              <T variant="caption" style={{ color: errorColor(homes.backdrop) }}>
                {error}
              </T>
            ) : null}
            {saved ? (
              <T variant="caption" style={{ color: accentColor(homes.backdrop) }}>
                Profile saved
              </T>
            ) : null}
            <Button
              variant="filled"
              accessibilityLabel="Save profile"
              isDark={homes.darkMode}
              tint={accentColor(homes.backdrop)}
              onPress={save}
            >
              Save profile
            </Button>
          </View>
        </Panel>
      </View>

      <View>
        <SectionTitle>Alerts</SectionTitle>
        <Ruled>
          <NavRow
            title="Search alerts"
            description="Saved searches that watch for new homes"
            detail={`${homes.alerts.filter((a) => a.active).length} on`}
            onPress={() => router.push("/templates/homes/alerts")}
          />
        </Ruled>
      </View>

      <View>
        <SectionTitle>Notifications</SectionTitle>
        <Ruled>
          <SettingRow title="New listings" description="Homes matching your budget">
            <Switch
              value={homes.notifyNewListings}
              onValueChange={homes.setNotifyNewListings}
              accessibilityLabel="New listings notifications"
              isDark={homes.darkMode}
            />
          </SettingRow>
          <SettingRow title="Price drops" description="When a favourite gets cheaper">
            <Switch
              value={homes.notifyPriceDrops}
              onValueChange={homes.setNotifyPriceDrops}
              accessibilityLabel="Price drop notifications"
              isDark={homes.darkMode}
            />
          </SettingRow>
          <SettingRow title="Viewing reminders" description="An hour before each viewing">
            <Switch
              value={homes.notifyViewingReminders}
              onValueChange={homes.setNotifyViewingReminders}
              accessibilityLabel="Viewing reminder notifications"
              isDark={homes.darkMode}
            />
          </SettingRow>
        </Ruled>
      </View>

      <View>
        <SectionTitle>Background</SectionTitle>
        <Panel>
          <BackdropControl />
        </Panel>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  headerText: {
    flex: 1,
  },
  form: {
    gap: 16,
  },
});
