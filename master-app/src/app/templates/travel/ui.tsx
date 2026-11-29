import React, { type ReactNode } from "react";
import {
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import {
  Avatar,
  Card,
  colors,
  Glass,
  IconButton,
  SegmentedControl,
  Separator,
  Text,
  type TextProps,
} from "glacia-native";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react-native";
import ChevronRightIcon from "@hugeicons/core-free-icons/ChevronRightIcon";
import FavouriteIcon from "@hugeicons/core-free-icons/FavouriteIcon";
import StarIcon from "@hugeicons/core-free-icons/StarIcon";
import { router } from "expo-router";

import type { ImageSourcePropType } from "react-native";
import { hostImageByName, useTravel, type BackdropMode, type ChatMsg, type Stay } from "./state";

/* ------------------------------------------------------------------ */
/*  Type faces — the journal and the ledger.                           */
/*  Place names are set in serif, like the cover of a travel journal;  */
/*  dates, money and references are set in the mono figure face,       */
/*  tabular, like entries in a guesthouse ledger.                      */
/* ------------------------------------------------------------------ */

export const SERIF = Platform.select({
  ios: "Georgia",
  android: "serif",
  default: "Georgia",
});

export const MONO = Platform.select({
  ios: "Menlo",
  android: "monospace",
  default: "Menlo",
});

/** The one accent: bronze, the colour of a brass key tag. */
export function accent(darkMode: boolean): string {
  return darkMode ? "#d9a45b" : "#8a5a1e";
}

/** Restrained red for cancelled bookings and destructive actions. */
export function danger(darkMode: boolean): string {
  return darkMode ? "#d97762" : "#b3402a";
}

/* ------------------------------------------------------------------ */
/*  T — Glacia Text threaded with the template's manual theme.         */
/* ------------------------------------------------------------------ */

export function T({ style, ...rest }: TextProps) {
  const { darkMode } = useTravel();
  return <Text isDark={darkMode} style={style} {...rest} />;
}

/* ------------------------------------------------------------------ */
/*  Figure — the same text set in the mono figure face: every date,    */
/*  price, fee and reference, tabular, so figures line up.             */
/* ------------------------------------------------------------------ */

export function Figure({ style, ...rest }: TextProps) {
  return (
    <T style={[{ fontFamily: MONO, fontVariant: ["tabular-nums"] }, style]} {...rest} />
  );
}

/* ------------------------------------------------------------------ */
/*  Backdrop — the three backgrounds, and nothing else.                */
/*  Dark: graphite #141415. Light: broken white #f7f4ee.               */
/*  Photo: the palm photo, full-bleed, under a neutral scrim.         */
/* ------------------------------------------------------------------ */

export function Backdrop() {
  const { backdrop } = useTravel();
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

/** The three-background switcher, used on Profile. */
export function BackdropControl() {
  const { backdrop, setBackdrop, darkMode } = useTravel();
  const modes: BackdropMode[] = ["dark", "light", "image"];
  return (
    <SegmentedControl
      segments={["Dark", "Light", "Photo"]}
      selectedIndex={modes.indexOf(backdrop)}
      onChange={(i) => setBackdrop(modes[i])}
      isDark={darkMode}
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
      <T variant="title" style={styles.screenTitle}>
        {title}
      </T>
      {subtitle ? (
        <T variant="body" muted style={styles.screenSubtitle}>
          {subtitle}
        </T>
      ) : null}
      <View style={styles.screenBody}>{children}</View>
    </ScrollView>
  );
}

export function SectionTitle({ children }: { children: ReactNode }) {
  return (
    <T variant="label" muted style={styles.sectionTitle}>
      {children}
    </T>
  );
}

/* ------------------------------------------------------------------ */
/*  Ruled — the open list. Rows sit directly on the backdrop,          */
/*  separated by full-bleed hairlines. This replaces the glass         */
/*  ListCard everywhere a list is a list, not a panel: messages,       */
/*  settings, amenities, reviews, booking rows. Glass is kept for     */
/*  floating things only (TabBar, reserve bar, message bubbles).       */
/* ------------------------------------------------------------------ */

export function Ruled({ children }: { children: ReactNode }) {
  const { darkMode } = useTravel();
  const items = React.Children.toArray(children);
  return (
    <View>
      {items.map((child, i) => (
        <View key={i}>
          {i > 0 ? <Separator isDark={darkMode} inset={0} /> : null}
          {child}
        </View>
      ))}
    </View>
  );
}

/** Kept for the few genuinely contained panels (reserve bar, sheets);
 *  lists use Ruled now. */
export function ListCard({
  children,
  style,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const { darkMode } = useTravel();
  return (
    <Card isDark={darkMode} padding={8} style={style}>
      {children}
    </Card>
  );
}

export function RowSeparator({ inset = 16 }: { inset?: number } = {}) {
  const { darkMode } = useTravel();
  return <Separator isDark={darkMode} inset={inset} />;
}

/** One quiet empty state for every list: a muted Hugeicons figure,
 *  a serif title, plain text, and the one action that fixes it. */
export function EmptyState({
  icon,
  title,
  body,
  action,
}: {
  icon: IconSvgElement;
  title: string;
  body: string;
  action?: ReactNode;
}) {
  const { darkMode } = useTravel();
  return (
    <View style={styles.emptyState}>
      <HugeiconsIcon
        icon={icon}
        size={44}
        color={darkMode ? colors.dark.muted : colors.light.muted}
      />
      <T variant="heading" style={[styles.emptyTitle, styles.center]}>
        {title}
      </T>
      <T variant="body" muted style={styles.center}>
        {body}
      </T>
      {action}
    </View>
  );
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
      <View style={styles.flex}>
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
  const { darkMode } = useTravel();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={title}
      style={({ pressed }) => [
        styles.navRow,
        pressed && {
          backgroundColor: darkMode ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.05)",
        },
      ]}
    >
      <View style={styles.flex}>
        <T variant="body">{title}</T>
        {description ? (
          <T variant="caption" muted style={styles.settingDescription}>
            {description}
          </T>
        ) : null}
      </View>
      {detail ? (
        <Figure variant="caption" muted>
          {detail}
        </Figure>
      ) : null}
      <HugeiconsIcon icon={ChevronRightIcon}
        size={18}
        color={darkMode ? colors.dark.muted : colors.light.muted}
      />
    </Pressable>
  );
}

/* ------------------------------------------------------------------ */
/*  Rating — a filled bronze star and the tabular figure, together.    */
/* ------------------------------------------------------------------ */

export function Rating({ value }: { value: number }) {
  const { darkMode } = useTravel();
  return (
    <View style={styles.rating}>
      <HugeiconsIcon icon={StarIcon} size={13} color={accent(darkMode)} fill={accent(darkMode)} />
      <Figure variant="caption">{value.toFixed(2)}</Figure>
    </View>
  );
}

/* ------------------------------------------------------------------ */
/*  Plate — the visual for a place. The place's bundled photo fills    */
/*  the frame, with the place name set in serif ink over a scrim;      */
/*  without a photo, one flat plate in the fixture hue, mixed 80%      */
/*  toward the mode's neutral, carries the name instead.               */
/* ------------------------------------------------------------------ */

function hexRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.replace("#", ""), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function mixHex(a: string, b: string, t: number): string {
  const [r1, g1, b1] = hexRgb(a);
  const [r2, g2, b2] = hexRgb(b);
  const c = (x: number, y: number) => Math.round(x + (y - x) * t);
  return `rgb(${c(r1, r2)}, ${c(g1, g2)}, ${c(b1, b2)})`;
}

/** The flat plate colour for a place in the current mode. */
export function plateColor(colors: [string, string], darkMode: boolean): string {
  const base = mixHex(colors[0], colors[1], 0.5);
  return mixHex(base, darkMode ? "#232325" : "#e9e1cf", 0.8);
}

export function Plate({
  colors,
  label,
  height,
  radius = 16,
  fontSize,
  image,
}: {
  colors: [string, string];
  label: string;
  height: number;
  radius?: number;
  fontSize?: number;
  /** Bundled photo; the flat plate is the fallback. */
  image?: ImageSourcePropType;
}) {
  const { darkMode } = useTravel();
  return (
    <View
      style={{
        height,
        borderRadius: radius,
        overflow: "hidden",
        backgroundColor: plateColor(colors, darkMode),
      }}
    >
      {image ? (
        <Image
          source={image}
          style={[StyleSheet.absoluteFill, { width: "100%", height: "100%" }]}
          resizeMode="cover"
        />
      ) : null}
      {image ? (
        <View
          style={[StyleSheet.absoluteFill, { backgroundColor: "rgba(0,0,0,0.30)" }]}
        />
      ) : null}
      <View style={styles.plateLabelWrap}>
        <Text
          isDark={darkMode}
          variant="title"
          style={[
            styles.plateLabel,
            image ? { color: "#ffffff" } : null,
            fontSize ? { fontSize, lineHeight: fontSize * 1.15 } : null,
          ]}
        >
          {label}
        </Text>
      </View>
    </View>
  );
}

/** The heart toggle used on every stay card and the detail gallery. */
export function HeartButton({ stayId }: { stayId: string }) {
  const { isSaved, toggleSaved, darkMode } = useTravel();
  const saved = isSaved(stayId);
  return (
    <IconButton
      accessibilityLabel={saved ? "Remove from saved" : "Save this stay"}
      onPress={() => toggleSaved(stayId)}
      isDark={darkMode}
      icon={
        <HugeiconsIcon icon={FavouriteIcon}
          size={18}
          color={saved ? accent(darkMode) : darkMode ? "#f5f2ec" : "#3d362a"}
          fill={saved ? accent(darkMode) : "transparent"}
        />
      }
    />
  );
}

/* ------------------------------------------------------------------ */
/*  StayCard — the stay as an open editorial entry, not a card.        */
/*  The photograph leads at full width; the heart floats on it as     */
/*  glass; the title, place and price sit below, on the backdrop.      */
/* ------------------------------------------------------------------ */

export function StayCard({ stay, wide = false }: { stay: Stay; wide?: boolean }) {
  const { price, destinationById, darkMode } = useTravel();
  const dest = destinationById(stay.destinationId);
  return (
    <Pressable
      onPress={() => router.push(`/templates/travel/stay/${stay.id}`)}
      accessibilityRole="button"
      accessibilityLabel={stay.title}
      style={({ pressed }) => [
        styles.stayCard,
        wide ? styles.stayCardWide : undefined,
        pressed && { opacity: 0.85 },
      ]}
    >
      <View>
        <Plate
          colors={stay.colors}
          label={dest?.city ?? "Wayfare"}
          height={wide ? 150 : 200}
          radius={16}
          fontSize={30}
          image={stay.image}
        />
        <View style={styles.heartOverlay}>
          <HeartButton stayId={stay.id} />
        </View>
      </View>
      <View style={styles.stayMeta}>
        <View style={styles.stayTitleRow}>
          <T variant="body" style={[styles.flex, styles.stayTitle]} numberOfLines={1}>
            {stay.title}
          </T>
          <Rating value={stay.rating} />
        </View>
        <T variant="caption" muted numberOfLines={1}>
          {dest?.city}, {dest?.country} · {stay.type} · up to {stay.guests} guests
        </T>
        <View style={styles.stayPriceRow}>
          <Figure variant="body">{price(stay.pricePerNight)}</Figure>
          <T variant="caption" muted>
            {" "}
            / night
          </T>
        </View>
      </View>
    </Pressable>
  );
}

/* ------------------------------------------------------------------ */
/*  The Message family.                                                */
/*                                                                     */
/*  The published glacia-native 0.6.0 package does not export Message  */
/*  components, so the thread is composed here from Glacia primitives  */
/*  (Glass, Avatar, Text), keeping the classic structure:              */
/*                                                                     */
/*    Message          — the row: alignment + avatar slot              */
/*    MessageAvatar    — the sender's initials avatar                  */
/*    MessageBubble    — the glass bubble surface                      */
/*    MessageContent   — the message text                              */
/*    MessageTimestamp — the small time label under the bubble         */
/* ------------------------------------------------------------------ */

export function Message({
  message,
  senderName,
}: {
  message: ChatMsg;
  senderName: string;
}) {
  const { darkMode } = useTravel();
  const mine = message.senderId === "me";

  return (
    <View style={[styles.messageRow, mine && styles.messageRowMine]}>
      {/* MessageAvatar */}
      {!mine ? (
        <View style={styles.messageAvatar}>
          <Avatar name={senderName} source={hostImageByName(senderName)} size="sm" isDark={darkMode} />
        </View>
      ) : null}

      <View style={[styles.messageColumn, mine && styles.messageColumnMine]}>
        {/* MessageBubble + MessageContent */}
        <Glass
          isDark={darkMode}
          tintColor={mine ? (darkMode ? "#8a5a1e" : "#a8742c") : undefined}
          style={[styles.bubble, mine ? styles.bubbleMine : styles.bubbleTheirs]}
        >
          <Text
            isDark={darkMode}
            variant="body"
            style={mine ? styles.bubbleTextMine : undefined}
          >
            {message.text}
          </Text>
        </Glass>

        {/* MessageTimestamp */}
        <Figure variant="caption" muted style={styles.messageTime}>
          {message.timeLabel}
          {mine ? " · Sent" : ""}
        </Figure>
      </View>
    </View>
  );
}

/** Three quiet dots while the simulated host reply is on its way. */
export function TypingIndicator({ senderName }: { senderName: string }) {
  const { darkMode } = useTravel();
  const dot = darkMode ? colors.dark.muted : colors.light.muted;
  return (
    <View style={styles.messageRow}>
      <View style={styles.messageAvatar}>
        <Avatar name={senderName} source={hostImageByName(senderName)} size="sm" isDark={darkMode} />
      </View>
      <View style={styles.messageColumn}>
        <Glass isDark={darkMode} style={[styles.bubble, styles.bubbleTheirs]}>
          <View style={styles.typingDots}>
            <View style={[styles.typingDot, { backgroundColor: dot, opacity: 1 }]} />
            <View style={[styles.typingDot, { backgroundColor: dot, opacity: 0.6 }]} />
            <View style={[styles.typingDot, { backgroundColor: dot, opacity: 0.3 }]} />
          </View>
        </Glass>
        <T variant="caption" muted style={styles.messageTime}>
          Typing
        </T>
      </View>
    </View>
  );
}

/* ------------------------------------------------------------------ */
/*  Status — a dot and a word, never colour alone. Upcoming is the     */
/*  bronze accent, past is muted, cancelled is restrained red.         */
/* ------------------------------------------------------------------ */

export function StatusBadge({ status }: { status: "upcoming" | "past" | "cancelled" }) {
  const { darkMode } = useTravel();
  const dotColor =
    status === "upcoming"
      ? accent(darkMode)
      : status === "cancelled"
        ? danger(darkMode)
        : darkMode
          ? colors.dark.muted
          : colors.light.muted;
  const word = status === "upcoming" ? "Upcoming" : status === "cancelled" ? "Cancelled" : "Completed";
  return (
    <View style={styles.statusBadge}>
      <View style={[styles.statusDot, { backgroundColor: dotColor }]} />
      <T variant="caption">{word}</T>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  screen: { flex: 1 },
  screenContent: {
    paddingHorizontal: 24,
    paddingTop: 112,
    paddingBottom: 32,
  },
  screenTitle: {},
  screenSubtitle: { marginTop: 4 },
  screenBody: { marginTop: 24, gap: 24 },
  sectionTitle: {
    marginBottom: 8,
  },
  center: { textAlign: "center" },
  emptyState: { alignItems: "center", gap: 10, paddingVertical: 32, paddingHorizontal: 16 },
  emptyTitle: { fontFamily: SERIF },
  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    gap: 16,
  },
  settingDescription: { marginTop: 2 },
  settingControl: { flexShrink: 0 },
  navRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    gap: 12,
    borderRadius: 12,
  },
  rating: { flexDirection: "row", alignItems: "center", gap: 4, flexShrink: 0 },
  plateLabelWrap: {
    position: "absolute",
    left: 16,
    bottom: 12,
  },
  plateLabel: {
    fontFamily: SERIF,
    fontWeight: "600",
  },
  heartOverlay: {
    position: "absolute",
    top: 8,
    right: 8,
  },
  stayCard: { gap: 0 },
  stayCardWide: { width: 270 },
  stayMeta: { paddingTop: 12, paddingBottom: 4, gap: 4 },
  stayTitle: { fontFamily: SERIF },
  stayTitleRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  stayPriceRow: { flexDirection: "row", alignItems: "baseline", marginTop: 4 },
  messageRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 8,
    marginVertical: 4,
    paddingHorizontal: 16,
  },
  messageRowMine: { justifyContent: "flex-end" },
  messageAvatar: { width: 28 },
  messageColumn: { maxWidth: "78%", alignItems: "flex-start" },
  messageColumnMine: { alignItems: "flex-end" },
  bubble: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 20 },
  bubbleMine: { borderBottomRightRadius: 6 },
  bubbleTheirs: { borderBottomLeftRadius: 6 },
  bubbleTextMine: { color: "#ffffff" },
  messageTime: { marginTop: 4, marginHorizontal: 4 },
  typingDots: { flexDirection: "row", alignItems: "center", gap: 4, paddingVertical: 4 },
  typingDot: { width: 6, height: 6, borderRadius: 3 },
  statusBadge: { flexDirection: "row", alignItems: "center", gap: 6, flexShrink: 0 },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
});
