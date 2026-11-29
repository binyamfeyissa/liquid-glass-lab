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
import Svg, { Circle, Rect } from "react-native-svg";
import {
  colors,
  Avatar,
  Badge,
  IconButton,
  SegmentedControl,
  Separator,
  Text,
  type TextProps,
} from "glacia-native";
import { HugeiconsIcon } from "@hugeicons/react-native";
import Bookmark01Icon from "@hugeicons/core-free-icons/Bookmark01Icon";
import ChevronLeftIcon from "@hugeicons/core-free-icons/ChevronLeftIcon";
import ChevronRightIcon from "@hugeicons/core-free-icons/ChevronRightIcon";
import { router } from "expo-router";

import { useHomes, type BackdropMode } from "./state";
import { agentOf, money, type Property } from "./data";

/* ------------------------------------------------------------------ */
/*  Theme tokens — one graphite/warm ramp, one bronze accent.          */
/*  Serif carries house names like the heading on a set of             */
/*  particulars; mono carries every figure (price, area, payment).     */
/*  Phase 2: listings are OPEN — photo-led rows with a hairline rule,  */
/*  never a glass card per home. Glass survives only where it floats:  */
/*  the TabBar, the save button over a photo, badges over a photo.     */
/* ------------------------------------------------------------------ */

export const MONO = Platform.OS === "ios" ? "Menlo" : "monospace";
export const SERIF = Platform.OS === "ios" ? "Georgia" : "serif";

/** Bronze — a brass door plate. Darker on light surfaces for contrast. */
export function accentColor(mode: BackdropMode): string {
  return mode === "light" ? "#96622a" : "#cf9a58";
}

/** Toned red for errors, per mode. */
export function errorColor(mode: BackdropMode): string {
  return mode === "light" ? "#b3261e" : "#e0655a";
}

function pageNeutral(mode: BackdropMode): string {
  return mode === "light" ? "#f7f4ee" : "#141415";
}

function inkTone(mode: BackdropMode): string {
  return mode === "light" ? "#292420" : "#101012";
}

function paperTone(mode: BackdropMode): string {
  return mode === "light" ? "#fdfbf7" : "#ededed";
}

/** Flat panel surface — paper in light mode, a quiet lift in dark. */
export function panelColor(mode: BackdropMode): string {
  return mode === "light" ? "#fdfbf7" : "#1d1d1f";
}

/** Hairline rule colour, per mode. */
export function hairlineColor(mode: BackdropMode): string {
  return mode === "light" ? "rgba(41,36,32,0.16)" : "rgba(255,255,255,0.16)";
}

export function mixHex(hex: string, target: string, amount: number): string {
  const parse = (h: string): [number, number, number] => [
    parseInt(h.slice(1, 3), 16),
    parseInt(h.slice(3, 5), 16),
    parseInt(h.slice(5, 7), 16),
  ];
  const [r1, g1, b1] = parse(hex);
  const [r2, g2, b2] = parse(target);
  const mix = (a: number, b: number) => Math.round(a + (b - a) * amount);
  const toHex = (n: number) => n.toString(16).padStart(2, "0");
  return `#${toHex(mix(r1, r2))}${toHex(mix(g1, g2))}${toHex(mix(b1, b2))}`;
}

/* ------------------------------------------------------------------ */
/*  T — Glacia Text threaded with the template's backdrop mode.        */
/*  Figure — the same text in mono with tabular figures.               */
/*  Serif — the same text in the particulars serif.                    */
/* ------------------------------------------------------------------ */

export function T({ style, ...rest }: TextProps) {
  const { darkMode } = useHomes();
  return <Text isDark={darkMode} style={style} {...rest} />;
}

export function Figure({ style, ...rest }: TextProps) {
  return (
    <T
      style={[{ fontFamily: MONO, fontVariant: ["tabular-nums"] }, style]}
      {...rest}
    />
  );
}

export function Serif({ style, ...rest }: TextProps) {
  return <T style={[{ fontFamily: SERIF }, style]} {...rest} />;
}

/* ------------------------------------------------------------------ */
/*  Backdrop — the three backgrounds, and nothing else.                */
/*  Dark: graphite #141415. Light: broken white #f7f4ee.               */
/*  Photo: the palm image, full-bleed, under a neutral scrim.         */
/* ------------------------------------------------------------------ */

export function Backdrop() {
  const { backdrop } = useHomes();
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
  const { backdrop, setBackdrop, darkMode } = useHomes();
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

/** Header row for stack screens: a back button + title. */
export function StackHeader({
  title,
  subtitle,
  titleStyle,
}: {
  title: string;
  subtitle?: string;
  titleStyle?: StyleProp<TextStyle>;
}) {
  const { backdrop, darkMode } = useHomes();
  return (
    <View style={styles.stackHeader}>
      <IconButton
        accessibilityLabel="Go back"
        onPress={() => router.back()}
        isDark={darkMode}
        size="md"
        tint={backdrop === "light" ? "#efe9df" : "#232325"}
        icon={<HugeiconsIcon icon={ChevronLeftIcon} size={20} color={colors[darkMode ? "dark" : "light"].foreground} />}
      />
      <View style={styles.settingText}>
        <T variant="heading" numberOfLines={1} style={titleStyle}>
          {title}
        </T>
        {subtitle ? (
          <T variant="caption" muted>
            {subtitle}
          </T>
        ) : null}
      </View>
    </View>
  );
}

/* ------------------------------------------------------------------ */
/*  List vocabulary shared by the screens.                             */
/*  Ruled — a plain list with a hairline between rows: the template's   */
/*  ledger. Panel — a flat (never glass) surface for forms and          */
/*  calculators. EmptyState — open text, no card.                      */
/* ------------------------------------------------------------------ */

export function SectionTitle({ children }: { children: ReactNode }) {
  return (
    <T variant="label" muted style={styles.sectionTitle}>
      {children}
    </T>
  );
}

/** Flat form/calculator surface: paper in light mode, a quiet lift in
 *  dark. Deliberately NOT a glass Card — forms sit on the page, not in
 *  a floating panel. */
export function Panel({
  children,
  style,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const { backdrop } = useHomes();
  return (
    <View style={[{ backgroundColor: panelColor(backdrop), borderRadius: 16, padding: 16 }, style]}>
      {children}
    </View>
  );
}

/** Hairline-separated plain list. Children are laid out in order with
 *  a 1pt rule between them; rows bring their own padding. */
export function Ruled({
  children,
  style,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const { backdrop } = useHomes();
  const rows = React.Children.toArray(children);
  return (
    <View style={style}>
      {rows.map((row, i) => (
        <View key={i}>
          {i > 0 ? (
            <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: hairlineColor(backdrop) }} />
          ) : null}
          {row}
        </View>
      ))}
    </View>
  );
}

export function RowSeparator() {
  const { darkMode } = useHomes();
  return <Separator isDark={darkMode} inset={16} />;
}

/** Open empty state: a title and a hint, no card around them. */
export function EmptyState({ title, hint }: { title: string; hint?: string }) {
  return (
    <View style={styles.emptyState}>
      <T variant="body">{title}</T>
      {hint ? (
        <T variant="caption" muted style={styles.emptyHint}>
          {hint}
        </T>
      ) : null}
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
  const { darkMode } = useHomes();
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
      <View style={styles.settingText}>
        <T variant="body">{title}</T>
        {description ? (
          <T variant="caption" muted style={styles.settingDescription}>
            {description}
          </T>
        ) : null}
      </View>
      {detail ? (
        <T variant="caption" muted style={styles.navDetail}>
          {detail}
        </T>
      ) : null}
      <HugeiconsIcon icon={ChevronRightIcon} size={20} color={colors[darkMode ? "dark" : "light"].muted} />
    </Pressable>
  );
}

/** A ledger row: muted label on the left, value on the right. An
 *  optional icon sits ahead of the label. Used for facts, receipts and
 *  calculator results — never inside a card. */
export function FactRow({
  label,
  value,
  figure = false,
  icon,
}: {
  label: string;
  value: string;
  figure?: boolean;
  icon?: ReactNode;
}) {
  return (
    <View style={styles.factRow}>
      <View style={styles.factLabel}>
        {icon}
        <T variant="caption" muted>
          {label}
        </T>
      </View>
      {figure ? (
        <Figure variant="body">{value}</Figure>
      ) : (
        <T variant="body">{value}</T>
      )}
    </View>
  );
}

/* ------------------------------------------------------------------ */
/*  PropertyVisual — a composed elevation scene per property. No       */
/*  image assets: one flat tonal plate (the fixture's sky stops        */
/*  averaged, mixed toward the mode neutral), hills and ground in      */
/*  neutral steps, and a house or tower silhouette in the fixture      */
/*  hue mixed toward the ink. `variant` steps the same plate           */
/*  (front / golden hour / evening); the evening view is the deepest   */
/*  step and its windows are lit in the bronze accent.                 */
/* ------------------------------------------------------------------ */

export function PropertyVisual({
  property,
  height = 150,
  variant = 0,
  radius = 12,
  image,
}: {
  property: Property;
  height?: number;
  variant?: number;
  radius?: number;
  /** Bundled photo; when provided (and this is the front view) it
      replaces the composed plate. Falls back to property.image. */
  image?: number;
}) {
  const { backdrop } = useHomes();
  const base = mixHex(property.palette[0], property.palette[1], 0.5);
  const plate =
    variant === 1
      ? mixHex(base, pageNeutral(backdrop), 0.38)
      : variant === 2
        ? mixHex(base, "#141415", 0.72)
        : mixHex(base, pageNeutral(backdrop), 0.5);
  const building = mixHex(property.silhouette, inkTone(backdrop), 0.6);
  const ground = mixHex(building, pageNeutral(backdrop), 0.35);
  const isTower = property.type === "Flat";
  const evening = variant === 2;
  const windowFill = evening ? "#cf9a58" : paperTone(backdrop);
  const photo = image ?? property.image;
  if (photo && variant === 0) {
    return (
      <View style={{ height, borderRadius: radius, overflow: "hidden" }}>
        <Image
          source={photo}
          resizeMode="cover"
          style={{ width: "100%", height: "100%" }}
        />
      </View>
    );
  }

  return (
    <View style={{ height, borderRadius: radius, overflow: "hidden" }}>
      <Svg width="100%" height="100%" viewBox="0 0 300 160" preserveAspectRatio="xMidYMid slice">
        <Rect x="0" y="0" width="300" height="160" fill={plate} />
        {/* distant hills */}
        <Rect x="-20" y="104" width="180" height="56" rx="28" fill={building} opacity={0.22} />
        <Rect x="170" y="110" width="170" height="50" rx="25" fill={building} opacity={0.16} />
        {/* ground */}
        <Rect x="0" y="128" width="300" height="32" fill={ground} opacity={0.55} />
        {isTower ? (
          <>
            <Rect x="118" y="34" width="64" height="96" rx="4" fill={building} />
            {[0, 1, 2, 3].map((row) =>
              [0, 1, 2].map((col) => (
                <Rect
                  key={`${row}-${col}`}
                  x={128 + col * 18}
                  y={44 + row * 22}
                  width="10"
                  height="13"
                  rx="2"
                  fill={windowFill}
                  opacity={evening || (row + col) % 3 !== 0 ? 0.95 : 0.35}
                />
              )),
            )}
            <Rect x="86" y="74" width="34" height="56" rx="3" fill={building} opacity={0.65} />
            <Rect x="182" y="88" width="28" height="42" rx="3" fill={building} opacity={0.5} />
          </>
        ) : (
          <>
            {/* house: body, roof, door, windows, chimney */}
            <Rect x="104" y="78" width="92" height="52" rx="3" fill={building} />
            <Rect x="94" y="66" width="112" height="16" rx="5" fill={building} opacity={0.9} />
            <Rect x="168" y="48" width="12" height="22" fill={building} opacity={0.9} />
            <Rect x="140" y="98" width="20" height="32" rx="3" fill={windowFill} opacity={0.9} />
            <Rect x="114" y="88" width="16" height="16" rx="2" fill={windowFill} />
            <Rect x="170" y="88" width="16" height="16" rx="2" fill={windowFill} />
            {/* trees */}
            <Circle cx="72" cy="106" r="17" fill={building} opacity={0.85} />
            <Rect x="69" y="116" width="6" height="14" fill={building} />
            <Circle cx="232" cy="110" r="13" fill={building} opacity={0.7} />
            <Rect x="229" y="118" width="6" height="12" fill={building} />
          </>
        )}
      </Svg>
    </View>
  );
}

/* ------------------------------------------------------------------ */
/*  SaveButton — the favourite toggle, wired to the shared store       */
/*  from anywhere. A glass pill over the photo: "Saved" takes the      */
/*  bronze accent, the live measure.                                   */
/* ------------------------------------------------------------------ */

export function SaveButton({ propertyId, large = false }: { propertyId: string; large?: boolean }) {
  const { backdrop, darkMode, isFavourite, toggleFavourite } = useHomes();
  const active = isFavourite(propertyId);
  return (
    <IconButton
      accessibilityLabel={active ? "Remove from favourites" : "Save to favourites"}
      onPress={() => toggleFavourite(propertyId)}
      isDark={darkMode}
      size={large ? "md" : "sm"}
      tint={backdrop === "light" ? "rgba(253,251,247,0.88)" : "rgba(20,20,21,0.78)"}
      icon={
        <HugeiconsIcon icon={Bookmark01Icon}
          size={16}
          color={
            active
              ? accentColor(backdrop)
              : colors[darkMode ? "dark" : "light"].foreground
          }
          fill={active ? accentColor(backdrop) : "none"}
        />
      }
    />
  );
}

/* ------------------------------------------------------------------ */
/*  PropertyCard — the catalogue entry used on Home, Search and Saved. */
/*  OPEN, not a card: the photograph leads, the particulars sit        */
/*  underneath as plain type, and a hairline closes the entry. The     */
/*  whole entry is one pressable that opens the property.              */
/* ------------------------------------------------------------------ */

export function PropertyCard({ property }: { property: Property }) {
  const { backdrop, darkMode } = useHomes();
  return (
    <Pressable
      onPress={() => router.push(`/templates/homes/property/${property.id}`)}
      accessibilityRole="button"
      accessibilityLabel={`${property.title}, ${money(property.price)}`}
      style={({ pressed }) => [pressed && { opacity: 0.7 }]}
    >
      <View>
        <PropertyVisual property={property} height={200} radius={16} image={property.image} />
        <View style={styles.cardBadge}>
          <Badge tone="muted" isDark={darkMode}>
            {property.status}
          </Badge>
        </View>
        <View style={styles.cardSave}>
          <SaveButton propertyId={property.id} />
        </View>
      </View>
      <View style={styles.cardBody}>
        <View style={styles.cardPriceRow}>
          <Figure variant="heading">{money(property.price)}</Figure>
          {property.newBuild ? (
            <Badge tone="muted" isDark={darkMode}>
              New build
            </Badge>
          ) : null}
        </View>
        <Serif variant="body" numberOfLines={1}>
          {property.title}
        </Serif>
        <T variant="caption" muted numberOfLines={1}>
          {property.address} · {property.area}
        </T>
        <Figure variant="caption" muted style={styles.cardFacts}>
          {property.beds} beds · {property.baths} baths · {property.sqft.toLocaleString()} sq ft
        </Figure>
      </View>
      <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: hairlineColor(backdrop), marginTop: 16 }} />
    </Pressable>
  );
}

/** Agent line used on the property page: name, role, rating, sales. */
export function AgentLine({ property }: { property: Property }) {
  const { darkMode } = useHomes();
  const agent = agentOf(property);
  return (
    <View style={styles.agentLine}>
      <Avatar name={agent.name} source={agent.image} size="md" isDark={darkMode} />
      <View style={styles.settingText}>
        <T variant="body">{agent.name}</T>
        <View style={styles.agentMeta}>
          <T variant="caption" muted>
            {agent.role + " · "}
          </T>
          <Figure variant="caption" muted>
            {agent.rating.toFixed(1)}
          </Figure>
          <T variant="caption" muted>
            {" rating · "}
          </T>
          <Figure variant="caption" muted>
            {String(agent.sales)}
          </Figure>
          <T variant="caption" muted>
            {" homes sold"}
          </T>
        </View>
      </View>
    </View>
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
  stackHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 16,
  },
  sectionTitle: {
    marginBottom: 8,
    marginLeft: 4,
  },
  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 4,
    gap: 12,
  },
  settingText: {
    flex: 1,
  },
  settingDescription: {
    marginTop: 2,
  },
  settingControl: {
    flexShrink: 0,
  },
  navRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 4,
    gap: 12,
    borderRadius: 12,
  },
  navDetail: {
    flexShrink: 0,
  },
  emptyState: {
    paddingVertical: 16,
    paddingHorizontal: 4,
    gap: 4,
  },
  emptyHint: {
    marginTop: 4,
  },
  factRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    gap: 12,
  },
  factLabel: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  cardBadge: {
    position: "absolute",
    top: 8,
    left: 8,
  },
  cardSave: {
    position: "absolute",
    top: 8,
    right: 8,
  },
  cardBody: {
    paddingHorizontal: 4,
    paddingTop: 12,
    gap: 4,
  },
  cardPriceRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  cardFacts: {
    marginTop: 4,
  },
  agentLine: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 4,
  },
  agentMeta: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 2,
  },
});
