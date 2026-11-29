import React, { type ReactNode } from "react";
import {
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import {
  colors,
  SegmentedControl,
  Separator,
  Text,
  type TextProps,
} from "glacia-native";
import { HugeiconsIcon } from "@hugeicons/react-native";
import ChevronRightIcon from "@hugeicons/core-free-icons/ChevronRightIcon";
import MapPinIcon from "@hugeicons/core-free-icons/MapPinIcon";
import StarIcon from "@hugeicons/core-free-icons/StarIcon";
import { RESTAURANT_IMAGES, type Job } from "./data";
import { useFleet, type BackdropMode } from "./state";

/* ------------------------------------------------------------------ */
/*  Theme tokens — one graphite/warm ramp, one hi-vis amber accent.    */
/* ------------------------------------------------------------------ */

export const MONO = Platform.OS === "ios" ? "Menlo" : "monospace";

/** Hi-vis amber. Darker on light surfaces for contrast. */
export function accentColor(mode: BackdropMode): string {
  return mode === "light" ? "#9a6206" : "#eda63f";
}

/** Chrome surfaces per mode, for the pieces Glacia does not style. */
export function chromeColors(mode: BackdropMode) {
  return mode === "light"
    ? {
        fill: "rgba(0,0,0,0.05)",
        pressed: "rgba(0,0,0,0.08)",
        bar: "#efe9df",
        line: "rgba(0,0,0,0.16)",
      }
    : {
        fill: "rgba(255,255,255,0.08)",
        pressed: "rgba(255,255,255,0.12)",
        bar: "#232325",
        line: "rgba(255,255,255,0.2)",
      };
}

/* ------------------------------------------------------------------ */
/*  Money formatting. One format everywhere: $1,234.56.                */
/* ------------------------------------------------------------------ */

export function money(amount: number): string {
  const sign = amount < 0 ? "-" : "";
  const abs = Math.abs(amount);
  return `${sign}$${abs.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

/* ------------------------------------------------------------------ */
/*  T — Glacia Text threaded with the template's manual theme.         */
/*  Figure — the same, in mono with tabular figures. Every payout,     */
/*  distance, time and count on screen is a Figure.                    */
/* ------------------------------------------------------------------ */

export function T({ style, ...rest }: TextProps) {
  const { darkMode } = useFleet();
  return <Text isDark={darkMode} style={style} {...rest} />;
}

export function Figure({ style, ...rest }: TextProps) {
  const { darkMode } = useFleet();
  return (
    <Text
      isDark={darkMode}
      style={{
        fontFamily: MONO,
        fontVariant: ["tabular-nums"],
        ...(style as object),
      }}
      {...rest}
    />
  );
}

/* ------------------------------------------------------------------ */
/*  Backdrop — the three backgrounds, and nothing else.                */
/*  Dark: graphite #141415. Light: broken white #f7f4ee.               */
/*  Photo: the palm image, full-bleed, under a neutral scrim.         */
/* ------------------------------------------------------------------ */

export function Backdrop() {
  const { backdrop } = useFleet();
  if (backdrop === "image") {
    return (
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Image
          source={require("./assets/tahoe-dark.jpg")}
          style={StyleSheet.absoluteFill}
          resizeMode="cover"
        />
        <View
          style={[
            StyleSheet.absoluteFill,
            { backgroundColor: "rgba(0,0,0,0.38)" },
          ]}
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
  const { backdrop, setBackdrop, darkMode } = useFleet();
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
/*  Shared list vocabulary                                             */
/* ------------------------------------------------------------------ */

export function SectionTitle({ children }: { children: ReactNode }) {
  return (
    <T variant="label" muted style={styles.sectionTitle}>
      {children}
    </T>
  );
}

export function RowSeparator() {
  const { darkMode } = useFleet();
  return <Separator isDark={darkMode} inset={16} />;
}

/**
 * Ruled — a plain list on the background, rows separated by hairlines.
 * The glass Card is reserved for the live moments (the offer, the active
 * delivery); everything else sits directly on the backdrop like a
 * Settings/Reminders list. Rows inside carry their own 16pt horizontal
 * padding, so the hairlines line up with the row text.
 */
export function Ruled({ children }: { children: ReactNode }) {
  const items = React.Children.toArray(children);
  return (
    <View>
      {items.map((child, i) => (
        <React.Fragment key={i}>
          {i > 0 ? <RowSeparator /> : null}
          {child}
        </React.Fragment>
      ))}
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
          <T variant="caption" muted style={styles.description}>
            {description}
          </T>
        ) : null}
      </View>
      <View style={styles.control}>{children}</View>
    </View>
  );
}

/** A tappable list row with a chevron. */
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
  const { darkMode, backdrop } = useFleet();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={title}
      style={({ pressed }) => [
        styles.navRow,
        pressed && { backgroundColor: chromeColors(backdrop).pressed },
      ]}
    >
      <View style={styles.flex}>
        <T variant="body">{title}</T>
        {description ? (
          <T variant="caption" muted style={styles.description}>
            {description}
          </T>
        ) : null}
      </View>
      {detail ? (
        <Figure variant="caption" muted style={styles.navDetail}>
          {detail}
        </Figure>
      ) : null}
      <HugeiconsIcon icon={ChevronRightIcon} size={20} color={colors[darkMode ? "dark" : "light"].muted} />
    </Pressable>
  );
}

/* ------------------------------------------------------------------ */
/*  Status as a dot + a word — the quiet status language.              */
/*  A filled dot carries the state; the word carries the meaning.      */
/*  No filled semantic badges anywhere in the template.                */
/* ------------------------------------------------------------------ */

export function Dot({ color, size = 8 }: { color: string; size?: number }) {
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: color,
      }}
    />
  );
}

export function statusLabel(status: Job["status"]): string {
  return status === "completed"
    ? "Completed"
    : status === "active"
      ? "Active"
      : status === "declined"
        ? "Declined"
        : "Offer";
}

/** Live states (active, offer) get the amber; finished gets ink; declined
 *  gets a muted grey. The dot is the only colour the status spends. */
export function statusDotColor(status: Job["status"], mode: BackdropMode): string {
  if (status === "active" || status === "offer") return accentColor(mode);
  if (status === "completed") return mode === "light" ? "#1f1b16" : "#ededed";
  return "rgba(127,127,127,0.6)";
}

export function StatusText({ status }: { status: Job["status"] }) {
  const { backdrop } = useFleet();
  return (
    <View style={styles.statusLine}>
      <Dot color={statusDotColor(status, backdrop)} />
      <T variant="caption" muted>
        {statusLabel(status)}
      </T>
    </View>
  );
}

/* ------------------------------------------------------------------ */
/*  Route stops — the map language of the template.                    */
/*  Pickup gets the amber pin, drop-off the ink pin, joined by one     */
/*  hairline route. Used on Home, Offer and Active so the route reads  */
/*  the same everywhere. The panel itself is a composed surface, not   */
/*  a real map — glacia-native ships no map component.                 */
/* ------------------------------------------------------------------ */

export interface RouteStop {
  title: string;
  address: string;
  /** Right-aligned mono meta: a time, or the distance. */
  meta?: string;
}

function Stop({
  kind,
  title,
  address,
  meta,
}: RouteStop & { kind: "pickup" | "dropoff" }) {
  const { darkMode, backdrop } = useFleet();
  const accent = accentColor(backdrop);
  const ink = darkMode ? "#ededed" : "#1f1b16";
  return (
    <View style={styles.stopRow}>
      <View style={styles.stopIcon}>
        <HugeiconsIcon
          icon={MapPinIcon}
          size={16}
          color={kind === "pickup" ? accent : ink}
        />
      </View>
      <View style={styles.flex}>
        <T variant="body" style={styles.stopTitle}>
          {title}
        </T>
        <T variant="caption" muted style={styles.stopSub}>
          {address}
        </T>
      </View>
      {meta ? (
        <Figure variant="caption" muted>
          {meta}
        </Figure>
      ) : null}
    </View>
  );
}

export function RouteStops({
  pickup,
  dropoff,
}: {
  pickup: RouteStop;
  dropoff: RouteStop;
}) {
  const { backdrop } = useFleet();
  return (
    <View>
      <Stop kind="pickup" {...pickup} />
      <View style={[styles.stopsLine, { backgroundColor: chromeColors(backdrop).line }]} />
      <Stop kind="dropoff" {...dropoff} />
    </View>
  );
}

/* ------------------------------------------------------------------ */
/*  Fleet-specific pieces                                              */
/* ------------------------------------------------------------------ */

function mixHex(a: string, b: string, t: number): string {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  const mixed = pa.map((v, i) => Math.round(v + (pb[i] - v) * t));
  return `#${mixed.map((v) => v.toString(16).padStart(2, "0")).join("")}`;
}

/** The flat plate colour for a fixture colour pair in the current mode. */
export function plateColor(colors: [string, string], dark: boolean): string {
  const averaged = mixHex(colors[0], colors[1], 0.5);
  return mixHex(averaged, dark ? "#232325" : "#efe9df", 0.55);
}

/**
 * Composed restaurant tile: one flat tonal plate mixed from the
 * restaurant's fixture colours toward the mode neutral, initial in ink.
 */
export function RestaurantTile({
  name,
  colors,
  size = 44,
  image,
}: {
  name: string;
  colors: [string, string];
  size?: number;
  image?: number;
}) {
  const { darkMode } = useFleet();
  const photo = image ?? RESTAURANT_IMAGES[name];
  if (photo) {
    return (
      <Image
        source={photo}
        style={{ width: size, height: size, borderRadius: 12 }}
        resizeMode="cover"
      />
    );
  }
  return (
    <View
      style={[
        styles.tile,
        {
          width: size,
          height: size,
          borderRadius: 12,
          backgroundColor: plateColor(colors, darkMode),
        },
      ]}
    >
      <Text
        isDark={darkMode}
        variant="heading"
        style={{
          color: darkMode ? "rgba(237,237,237,0.92)" : "rgba(31,27,22,0.85)",
        }}
      >
        {name.charAt(0)}
      </Text>
    </View>
  );
}

/**
 * Stars are Hugeicons — glacia-native has no rating widget.
 * Set in ink, never in an accent: the number beside them is the figure.
 */
export function Stars({ count, size = 15 }: { count: number; size?: number }) {
  const { darkMode } = useFleet();
  const ink = darkMode ? "#ededed" : "#1f1b16";
  return (
    <View style={{ flexDirection: "row", gap: 2, alignItems: "center" }}>
      {[0, 1, 2, 3, 4].map((i) => (
        <HugeiconsIcon icon={StarIcon}
          key={i}
          size={size}
          color={i < count ? ink : "rgba(127,127,127,0.45)"}
          fill={i < count ? ink : "none"}
        />
      ))}
    </View>
  );
}

/**
 * One job in a list — a receipt row. Left: photo, name, status dot +
 * word with the time. Right: payout and distance, both mono figures,
 * right-aligned. The distance lives here; the full route is on the
 * job detail screen.
 */
export function JobRow({
  job,
  onPress,
}: {
  job: Job;
  onPress?: () => void;
}) {
  const { darkMode, backdrop } = useFleet();
  const time = job.deliveredTime ?? job.pickupTime;
  const body = (
    <>
      <RestaurantTile name={job.restaurant} colors={job.colors} />
      <View style={styles.flex}>
        <T variant="body" numberOfLines={1}>
          {job.restaurant}
        </T>
        <View style={styles.statusLine}>
          <Dot color={statusDotColor(job.status, backdrop)} />
          <T variant="caption" muted>
            {statusLabel(job.status)}
          </T>
          {time ? (
            <Figure variant="caption" muted>
              · {time}
            </Figure>
          ) : null}
        </View>
      </View>
      <View style={styles.jobFigures}>
        <Figure variant="heading">{money(job.payout)}</Figure>
        <Figure variant="caption" muted>
          {job.distanceKm.toFixed(1)} km
        </Figure>
      </View>
    </>
  );
  if (!onPress) return <View style={styles.jobRow}>{body}</View>;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${job.restaurant}, ${job.status}, ${money(job.payout)}`}
      style={({ pressed }) => [
        styles.jobRow,
        pressed && { backgroundColor: chromeColors(backdrop).pressed },
      ]}
    >
      {body}
    </Pressable>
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
  screenSubtitle: { marginTop: 8 },
  screenBody: { marginTop: 24, gap: 24 },
  sectionTitle: {
    marginBottom: 8,
    marginLeft: 8,
  },
  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 16,
    gap: 16,
  },
  description: { marginTop: 2 },
  control: { flexShrink: 0 },
  navRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 16,
    gap: 12,
    borderRadius: 12,
  },
  navDetail: { flexShrink: 0 },
  tile: {
    alignItems: "center",
    justifyContent: "center",
  },
  statusLine: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 4,
  },
  stopRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 6,
  },
  stopIcon: { width: 20, alignItems: "center", flexShrink: 0 },
  stopTitle: { fontWeight: "600" },
  stopSub: { marginTop: 2 },
  stopsLine: {
    width: 2,
    height: 12,
    marginLeft: 9,
  },
  jobRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 16,
    gap: 12,
    borderRadius: 12,
  },
  jobFigures: { alignItems: "flex-end", gap: 2, flexShrink: 0 },
});
