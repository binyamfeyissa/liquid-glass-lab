import React, { useEffect, useRef } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { Card, Text } from "glacia-native";

import { COMPONENTS } from "../../components";
import { DEMOS } from "../../component-demos";
import { useBackdropMode, type BackdropMode } from "../../theme";
import { ModeToggle } from "../../backdrop";

function isBackdropMode(value: string | undefined): value is BackdropMode {
  return value === "light" || value === "dark" || value === "image";
}

/**
 * One component, live. The home list passes the host's current backdrop
 * mode as a route param (`backdrop`), read once on mount — the same
 * pattern the templates use (BankProvider) — so the page opens on the
 * background the owner just picked; standalone it falls back to dark.
 * The ◐ toggle in the header cycles Light → Dark → Image while the
 * page is open, so the owner can switch backgrounds mid-recording
 * without leaving the page. Purpose: record each component in action
 * for the website component list.
 *
 * Clearances follow the host rules: content reserves 112pt at the top
 * (the invisible "‹ Components" back pill) and 128pt at the bottom.
 */
export default function ComponentDetail() {
  const params = useLocalSearchParams();
  const { isDark, mode, setMode } = useBackdropMode();

  const slugParam = params.slug;
  const slug = Array.isArray(slugParam) ? slugParam[0] : slugParam;
  const entry = COMPONENTS.find((e) => e.slug === slug);

  // Apply the route param once on mount. The ref guard keeps the
  // on-page toggle in charge afterwards — navigating or toggling never
  // re-applies the param.
  const appliedParam = useRef(false);
  useEffect(() => {
    if (appliedParam.current) return;
    appliedParam.current = true;
    const p = params.backdrop;
    const v = Array.isArray(p) ? p[0] : p;
    if (isBackdropMode(v) && v !== mode) setMode(v);
    // Mount-only: the param is the initial mode, not a live binding.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const Demo = entry ? DEMOS[entry.slug] : undefined;

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.content}
    >
      <View style={styles.headerRow}>
        <View style={styles.flex} />
        <ModeToggle />
      </View>
      {entry && Demo ? (
        <>
          <Text isDark={isDark} variant="title" style={styles.title}>
            {entry.name}
          </Text>
          <Text isDark={isDark} variant="caption" muted style={styles.subtitle}>
            {entry.blurb} — tap ◐ above to switch Dark / Light / Photo
            while recording.
          </Text>
          <Card isDark={isDark} style={styles.demoCard}>
            <Demo />
          </Card>
        </>
      ) : (
        <>
          <Text isDark={isDark} variant="title" style={styles.title}>
            Not found
          </Text>
          <Text isDark={isDark} variant="caption" muted style={styles.subtitle}>
            No component named “{slug}”. Go back and pick one from the
            Components list.
          </Text>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 20, paddingTop: 112, paddingBottom: 128 },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 36,
  },
  flex: { flex: 1 },
  title: { fontSize: 40, letterSpacing: -0.6, marginTop: 4 },
  subtitle: { marginTop: 6 },
  demoCard: { marginTop: 16, padding: 16 },
});
