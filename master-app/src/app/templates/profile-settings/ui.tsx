import React, { type ReactNode } from "react";
import {
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from "react-native";
import {
  SegmentedControl,
  Separator,
  Text,
  type TextProps,
  type TextVariant,
} from "glacia-native";
import { HugeiconsIcon } from "@hugeicons/react-native";
import ChevronRightIcon from "@hugeicons/core-free-icons/ChevronRightIcon";

import { useAppState, type BackdropMode } from "./state";

/* ------------------------------------------------------------------ */
/*  Faces — mono for figures, serif for names.                         */
/* ------------------------------------------------------------------ */

export const MONO = Platform.OS === "ios" ? "Menlo" : "monospace";
export const SERIF = Platform.OS === "ios" ? "Georgia" : "serif";

/** Ink blue. Darker on light surfaces for contrast. */
export function accentColor(mode: BackdropMode): string {
  return mode === "light" ? "#1e4f7a" : "#7aa5c9";
}

/** Muted text colour for marks (chevron icon, status dot when idle). */
export function mutedColor(isDark: boolean): string {
  return isDark ? "#a1a1a6" : "#7b7266";
}

/* ------------------------------------------------------------------ */
/*  T — Glacia Text that follows the template's text-size setting.     */
/*  Glacia's Text lets `style` override its type scale, so scaling is  */
/*  just proportional fontSize/lineHeight overrides.                   */
/*  NOTE: Glacia's Text silently drops array styles, so the scale and  */
/*  the caller style are flattened into one object before handing      */
/*  them over — the old `[scaled, style]` array never applied.         */
/* ------------------------------------------------------------------ */

const TYPE_SCALE: Record<TextVariant, { fontSize: number; lineHeight: number }> = {
  title: { fontSize: 28, lineHeight: 34 },
  heading: { fontSize: 20, lineHeight: 26 },
  body: { fontSize: 16, lineHeight: 22 },
  label: { fontSize: 13, lineHeight: 18 },
  caption: { fontSize: 12, lineHeight: 16 },
};

export function T({ variant = "body", style, ...rest }: TextProps) {
  const { textScale, glaciaDark } = useAppState();
  const base = TYPE_SCALE[variant];
  const scaled: TextStyle | undefined =
    textScale === 1
      ? undefined
      : {
          fontSize: Math.round(base.fontSize * textScale),
          lineHeight: Math.round(base.lineHeight * textScale),
        };
  return (
    <Text
      variant={variant}
      isDark={glaciaDark}
      style={StyleSheet.flatten([scaled, style])}
      {...rest}
    />
  );
}

function merged(style: TextProps["style"]): Record<string, unknown> {
  return Array.isArray(style)
    ? Object.assign({}, ...style)
    : ((style as Record<string, unknown>) ?? {});
}

/* ------------------------------------------------------------------ */
/*  Figure — every figure in the mono face: storage, counts, version,  */
/*  intensity. Tabular, so columns line up.                            */
/*  Serif — the profile name and the app name, set like a file card.   */
/*  Both hand Glacia's Text a single merged object — array styles      */
/*  would be dropped.                                                  */
/* ------------------------------------------------------------------ */

export function Figure({ style, ...rest }: TextProps) {
  const { glaciaDark } = useAppState();
  return (
    <Text
      isDark={glaciaDark}
      style={{ fontFamily: MONO, fontVariant: ["tabular-nums"], ...merged(style) }}
      {...rest}
    />
  );
}

export function Serif({ style, ...rest }: TextProps) {
  const { glaciaDark } = useAppState();
  return (
    <Text isDark={glaciaDark} style={{ fontFamily: SERIF, ...merged(style) }} {...rest} />
  );
}

/* ------------------------------------------------------------------ */
/*  Backdrop — the three backgrounds, and nothing else.                */
/*  Dark: graphite #141415. Light: broken white #f7f4ee.               */
/*  Photo: the palm photo, full-bleed, under a neutral scrim.         */
/* ------------------------------------------------------------------ */

export function Backdrop() {
  const { backdrop } = useAppState();
  if (backdrop === "image") {
    return (
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Image
          source={require("./assets/tahoe-dark.jpg")}
          style={StyleSheet.absoluteFill}
          resizeMode="cover"
        />
        <View
          style={[StyleSheet.absoluteFill, { backgroundColor: "rgba(0,0,0,0.38)" }]}
        />
      </View>
    );
  }
  return (
    <View
      pointerEvents="none"
      style={[
        StyleSheet.absoluteFill,
        { backgroundColor: backdrop === "light" ? "#f7f4ee" : "#141415" },
      ]}
    />
  );
}

/** The three-background switcher, used on Appearance. */
export function BackdropControl() {
  const { backdrop, setBackdrop, isDark } = useAppState();
  const modes: BackdropMode[] = ["dark", "light", "image"];
  return (
    <SegmentedControl
      segments={["Dark", "Light", "Photo"]}
      selectedIndex={modes.indexOf(backdrop)}
      onChange={(i) => setBackdrop(modes[i])}
      isDark={isDark}
      accessibilityLabel="Background"
    />
  );
}

/* ------------------------------------------------------------------ */
/*  Screen — scrollable page shell with a title block.                 */
/* ------------------------------------------------------------------ */

/** Bottom clearance for tab screens: the floating TabBar is 64pt tall
 *  + 8pt top pad + the bottom safe-area inset (up to 34pt home indicator,
 *  48pt Android 3-button nav), so 128pt lets the last row scroll fully
 *  clear of the bar. Only tab screens use it (see Screen belowTabBar);
 *  stack/detail screens keep their 32pt bottom padding. */
export const TAB_BAR_CLEARANCE = 128;

export function Screen({
  title,
  subtitle,
  children,
  belowTabBar,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
  /** True on tab screens: the floating TabBar overlays the scene, so the
   *  scroll content gets TAB_BAR_CLEARANCE of bottom padding and the last
   *  row can scroll up above the bar instead of hiding behind it. False
   *  (default) on stack/detail screens, which have no bar over them. */
  belowTabBar?: boolean;
}) {
  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={
        belowTabBar
          ? [styles.screenContent, { paddingBottom: TAB_BAR_CLEARANCE }]
          : styles.screenContent
      }
      showsVerticalScrollIndicator={false}
    >
      <T variant="title">{title}</T>
      {subtitle ? (
        <T variant="body" muted style={styles.screenSubtitle}>
          {subtitle}
        </T>
      ) : null}
      <View style={styles.screenBody}>{children}</View>
    </ScrollView>
  );
}

/* ------------------------------------------------------------------ */
/*  SectionTitle + Ruled + Panel + rows — the settings-list vocabulary.
/*  Settings live in open ruled lists on the backdrop, separated by
/*  hairlines — the Apple Settings pattern. Glass Card wrapping is gone
/*  from content; glass remains only where it floats (TabBar, sheets).
/*  Panel is a flat fill surface, used only for form groups.          */
/* ------------------------------------------------------------------ */

export function SectionTitle({ children }: { children: ReactNode }) {
  return (
    <T variant="label" muted style={styles.sectionTitle}>
      {children}
    </T>
  );
}

/** Open ruled list: children separated by full-bleed hairlines, no card. */
export function Ruled({ children }: { children: ReactNode }) {
  const items = React.Children.toArray(children);
  return (
    <View>
      {items.map((child, i) => (
        <React.Fragment key={i}>
          {child}
          {i < items.length - 1 ? <RowSeparator /> : null}
        </React.Fragment>
      ))}
    </View>
  );
}

/** Flat fill panel for form groups — fill, not glass. */
export function Panel({
  children,
  style,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const { isDark } = useAppState();
  return (
    <View
      style={[
        styles.panel,
        { backgroundColor: isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.035)" },
        style,
      ]}
    >
      {children}
    </View>
  );
}

export function RowSeparator() {
  const { glaciaDark } = useAppState();
  return <Separator isDark={glaciaDark} />;
}

/** A label + optional description on the left, a control on the right. */
export function SettingRow({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <View style={styles.settingRow}>
      <View style={styles.settingText}>
        <T variant="body">{title}</T>
        {description ? (
          <T variant="caption" muted style={styles.settingDescription}>
            {description}
          </T>
        ) : null}
      </View>
      <View style={styles.settingControl}>{children}</View>
    </View>
  );
}

/** A small dot for "this is the live one" — quiet, never a badge. */
export function StatusDot({ color }: { color: string }) {
  return <View style={[styles.statusDot, { backgroundColor: color }]} />;
}

/** A tappable list row with a chevron, for menus and link lists. */
export function NavRow({
  title,
  description,
  detail,
  onPress,
}: {
  title: string;
  description?: string;
  detail?: string;
  onPress: () => void;
}) {
  const { isDark } = useAppState();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={title}
      style={({ pressed }) => [
        styles.navRow,
        pressed && { backgroundColor: isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.05)" },
      ]}
    >
      <View style={styles.settingText}>
        <T variant="body">{title}</T>
        {description ? (
          <T variant="caption" muted style={styles.settingDescription}>
            {description}
          </T>
        ) : null}
      </View>
      {detail ? (
        <Figure variant="caption" muted style={styles.navDetail}>
          {detail}
        </Figure>
      ) : null}
      <HugeiconsIcon
        icon={ChevronRightIcon}
        size={18}
        color={mutedColor(isDark)}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  screenContent: {
    paddingHorizontal: 24,
    paddingTop: 112,
    paddingBottom: 32,
  },
  screenSubtitle: {
    marginTop: 8,
  },
  screenBody: {
    marginTop: 24,
    gap: 24,
  },
  sectionTitle: {
    marginBottom: 8,
    marginLeft: 8,
  },
  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    gap: 12,
  },
  settingText: {
    flex: 1,
  },
  settingDescription: {
    marginTop: 4,
  },
  settingControl: {
    flexShrink: 0,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    flexShrink: 0,
  },
  panel: {
    borderRadius: 16,
    padding: 16,
  },
  navRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    gap: 12,
    borderRadius: 12,
  },
  navDetail: {
    flexShrink: 0,
  },
});
