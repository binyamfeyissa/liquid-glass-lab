import React, { useEffect, useRef } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { Text } from "glacia-native";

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

  // Long names must fit on ONE line: at 40pt "SegmentedControl"
  // (17 chars) is ~394pt wide, wider than the 353pt content column, so it
  // wrapped mid-word ("SegmentedContro" + "l"). Scale the title down from
  // the name length (0.58em average glyph, 330pt of usable width) — only
  // SegmentedControl actually shrinks, to 33pt; everything else stays 40pt.
  // numberOfLines={1} guarantees one line even on a narrower phone.
  const titleFontSize = entry
    ? Math.max(
        24,
        Math.min(40, Math.floor(330 / (entry.name.length * 0.58))),
      )
    : 40;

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
          <Text
            isDark={isDark}
            variant="title"
            numberOfLines={1}
            style={[
              styles.title,
              {
                fontSize: titleFontSize,
                lineHeight: Math.round(titleFontSize * 1.15),
              },
            ]}
          >
            {entry.name}
          </Text>
          <Text isDark={isDark} variant="caption" muted style={styles.subtitle}>
            {entry.blurb} — tap ◐ above to switch Dark / Light / Photo
            while recording.
          </Text>
          <View style={styles.demo}>
            <Demo />
          </View>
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
  // The title variant's own lineHeight is 34pt, shorter than this 40pt
  // override — descenders (ToggleGroup, MorphGroup) would clip. The entry
  // title sets its own lineHeight from its scaled size; this is only the
  // short "Not found" fallback, which has no descenders.
  title: { fontSize: 40, lineHeight: 46, letterSpacing: -0.6, marginTop: 4 },
  subtitle: { marginTop: 6 },
  demo: { marginTop: 16 },
});
