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
  colors,
  Badge, SegmentedControl, Separator, Text, type TextProps
} from "glacia-native";
import { HugeiconsIcon } from "@hugeicons/react-native";
import ArrowDown01Icon from "@hugeicons/core-free-icons/ArrowDown01Icon";
import ArrowUp01Icon from "@hugeicons/core-free-icons/ArrowUp01Icon";
import ChevronRightIcon from "@hugeicons/core-free-icons/ChevronRightIcon";
import MinusSignIcon from "@hugeicons/core-free-icons/MinusSignIcon";
import { useWallet, type Asset, type BackdropMode, type WalletTx } from "./state";

/* ------------------------------------------------------------------ */
/*  Theme tokens — one graphite/warm ramp, one deep-indigo accent.     */
/* ------------------------------------------------------------------ */

export const MONO = Platform.OS === "ios" ? "Menlo" : "monospace";

/** Deep indigo. Darker on light surfaces for contrast. */
export function accentColor(mode: BackdropMode): string {
  return mode === "light" ? "#4338ca" : "#818cf8";
}

/** Toned semantic colour for 24h change figures. */
export function changeColor(pct: number, mode: BackdropMode): string {
  if (pct > 0) return mode === "light" ? "#1e7a4c" : "#45a878";
  if (pct < 0) return mode === "light" ? "#b3402a" : "#d97762";
  return mode === "light" ? "#7b7266" : "#85858b";
}

/** Restrained green for successful states (dot + word, never colour alone). */
export function successColor(mode: BackdropMode): string {
  return mode === "light" ? "#1e7a4c" : "#45a878";
}

/* ------------------------------------------------------------------ */
/*  T — Glacia Text threaded with the template's manual theme.         */
/*  Figure — the same text set in the mono figure face: every number   */
/*  in the app (balances, prices, quantities, card numbers) is mono    */
/*  and tabular, so figures line up wherever they appear.              */
/* ------------------------------------------------------------------ */

export function T({ style, ...rest }: TextProps) {
  const { darkMode } = useWallet();
  return <Text isDark={darkMode} style={style} {...rest} />;
}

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
  const { backdrop } = useWallet();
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
  const { backdrop, setBackdrop, darkMode } = useWallet();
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
  title?: string;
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
      {title ? (
        <T variant="title" style={styles.screenTitle}>
          {title}
        </T>
      ) : null}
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
/*  List vocabulary shared by the screens.                             */
/*  Lists are OPEN: rows on the backdrop, separated by full-bleed      */
/*  hairlines. The glass ListCard is retired — glass lives only in     */
/*  the floating TabBar and in sheets, never around a ledger row.      */
/* ------------------------------------------------------------------ */

export function SectionTitle({ children }: { children: ReactNode }) {
  return (
    <T variant="label" muted style={styles.sectionTitle}>
      {children}
    </T>
  );
}

/** Open ruled list: children separated by full-bleed hairlines. */
export function Ruled({ children }: { children: ReactNode }) {
  const { darkMode } = useWallet();
  const items = React.Children.toArray(children).filter(Boolean);
  return (
    <View>
      {items.map((child, i) => (
        <React.Fragment key={i}>
          {i > 0 ? <Separator isDark={darkMode} inset={0} /> : null}
          {child}
        </React.Fragment>
      ))}
    </View>
  );
}

export function RowSeparator({ inset = 16 }: { inset?: number }) {
  const { darkMode } = useWallet();
  return <Separator isDark={darkMode} inset={inset} />;
}

/** A label on the left, a mono value on the right — the receipt row
 *  used for conversions, reviews and fee breakdowns. */
export function FactRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.factRow}>
      <T variant="body" muted>
        {label}
      </T>
      <Figure variant="body" style={styles.factValue}>
        {value}
      </Figure>
    </View>
  );
}

/** Status as dot + word, never colour alone. */
export function StatusLine({
  tone,
  children,
}: {
  tone: "success" | "accent" | "muted";
  children: ReactNode;
}) {
  const { backdrop, darkMode } = useWallet();
  const dot =
    tone === "success"
      ? successColor(backdrop)
      : tone === "accent"
        ? accentColor(backdrop)
        : darkMode
          ? colors.dark.muted
          : colors.light.muted;
  return (
    <View style={styles.statusLine}>
      <View style={[styles.statusDot, { backgroundColor: dot }]} />
      <T variant="body">{children}</T>
    </View>
  );
}

/** Quiet open empty state: one muted Hugeicons figure, one plain line. */
export function EmptyState({ icon, text }: { icon: ReactNode; text: string }) {
  return (
    <View style={styles.emptyState}>
      {icon}
      <T variant="body" muted style={styles.emptyText}>
        {text}
      </T>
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
  const { darkMode } = useWallet();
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
          <T variant="caption" muted style={styles.description}>
            {description}
          </T>
        ) : null}
      </View>
      {detail ? (
        <T variant="caption" muted>
          {detail}
        </T>
      ) : null}
      <HugeiconsIcon icon={ChevronRightIcon} size={18} color={darkMode ? colors.dark.muted : colors.light.muted} />
    </Pressable>
  );
}

/* ------------------------------------------------------------------ */
/*  AssetTile — the asset's coin: a neutral disc with its symbol.      */
/*  The asset hues stay in the fixture data; they do not paint the UI. */
/* ------------------------------------------------------------------ */

export function AssetTile({ asset, size = 42 }: { asset: Asset; size?: number }) {
  const { darkMode } = useWallet();
  return (
    <View
      style={[
        styles.assetTile,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: darkMode ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.04)",
          borderColor: darkMode ? "rgba(255,255,255,0.10)" : "rgba(0,0,0,0.08)",
        },
      ]}
    >
      <T variant="body" style={{ fontWeight: "600" }}>
        {asset.id === "usd" ? "$" : asset.id === "eur" ? "€" : asset.symbol.charAt(0)}
      </T>
    </View>
  );
}

/* ------------------------------------------------------------------ */
/*  ChangeText — a signed percent in mono, toned green up, red down,   */
/*  with a Hugeicons arrow so the direction is readable, not just      */
/*  coloured.                                                          */
/* ------------------------------------------------------------------ */

export function ChangeText({ pct, style }: { pct: number; style?: TextProps["style"] }) {
  const { backdrop } = useWallet();
  const color = changeColor(pct, backdrop);
  const icon = pct > 0 ? ArrowUp01Icon : pct < 0 ? ArrowDown01Icon : MinusSignIcon;
  return (
    <View style={styles.changeText}>
      <HugeiconsIcon icon={icon} size={12} color={color} />
      <Figure variant="caption" style={[{ color }, style]}>
        {Math.abs(pct).toFixed(2)}%
      </Figure>
    </View>
  );
}

/* ------------------------------------------------------------------ */
/*  SparkBars — price history as a row of plain Views (glacia-native   */
/*  has no chart components; bars are the chart). Bars read in neutral */
/*  steps of the ramp; the last bar — the current price — is the       */
/*  accent. The scale is named outright underneath, so the bars        */
/*  communicate something instead of looking impressive.               */
/* ------------------------------------------------------------------ */

export function SparkBars({
  points,
  height = 56,
  bars = 14,
}: {
  points: number[];
  height?: number;
  bars?: number;
}) {
  const wallet = useWallet();
  const { backdrop } = wallet;
  const slice = points.slice(-bars);
  const min = Math.min(...slice);
  const max = Math.max(...slice);
  const span = max - min || 1;
  const barColor = backdrop === "light" ? "rgba(31,27,22,0.28)" : "rgba(237,237,237,0.30)";
  return (
    <View accessibilityLabel="Price history, simulated">
      <View style={[styles.sparkRow, { height }]}>
        {slice.map((p, i) => {
          const h = 18 + ((p - min) / span) * (height - 22);
          const last = i === slice.length - 1;
          return (
            <View
              key={i}
              style={[
                styles.sparkBar,
                { height: h, backgroundColor: last ? accentColor(backdrop) : barColor },
              ]}
            />
          );
        })}
      </View>
      <View style={styles.sparkScale}>
        <Figure variant="caption" muted>
          {wallet.fmt(min)}
        </Figure>
        <Figure variant="caption" muted>
          Scale {wallet.fmt(min)} – {wallet.fmt(max)}
        </Figure>
        <Figure variant="caption" muted>
          {wallet.fmt(max)}
        </Figure>
      </View>
    </View>
  );
}

/* ------------------------------------------------------------------ */
/*  AssetRow — one asset on Home; taps through to its detail screen.   */
/* ------------------------------------------------------------------ */

export function AssetRow({ asset, onPress }: { asset: Asset; onPress: () => void }) {
  const wallet = useWallet();
  const balance = wallet.balanceOf(asset.id);
  const value = wallet.valueUSDOf(asset.id);
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${asset.name}, ${wallet.fmtQty(asset.id, balance)}`}
      style={({ pressed }) => [
        styles.navRow,
        pressed && {
          backgroundColor: wallet.darkMode ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.05)",
        },
      ]}
    >
      <AssetTile asset={asset} />
      <View style={styles.flex}>
        <T variant="body">{asset.name}</T>
        <Figure variant="caption" muted style={styles.description}>
          {wallet.hideBalances ? "••••" : wallet.fmtQty(asset.id, balance)}
        </Figure>
      </View>
      <View style={styles.valueCol}>
        <Figure variant="body">{wallet.hideBalances ? "••••" : wallet.fmt(value)}</Figure>
        <ChangeText pct={asset.change24h} style={styles.changeAlign} />
      </View>
    </Pressable>
  );
}

/* ------------------------------------------------------------------ */
/*  TxRow — one wallet movement, used on Home and Activity.            */
/* ------------------------------------------------------------------ */

const TX_LABEL: Record<WalletTx["type"], string> = {
  buy: "Buy",
  sell: "Sell",
  swap: "Swap",
  send: "Send",
  receive: "Receive",
  topup: "Top up",
  payment: "Payment",
};

export function TxBadge({ type }: { type: WalletTx["type"] }) {
  const { darkMode } = useWallet();
  return (
    <Badge tone="muted" isDark={darkMode}>
      {TX_LABEL[type]}
    </Badge>
  );
}

export function TxRow({ tx }: { tx: WalletTx }) {
  const wallet = useWallet();
  return (
    <View style={styles.txRow}>
      <View style={styles.flex}>
        <T variant="body" numberOfLines={1}>
          {tx.title}
        </T>
        <T variant="caption" muted style={styles.description}>
          {tx.detail} · {tx.dateLabel}
        </T>
      </View>
      <View style={styles.valueCol}>
        <Figure variant="body">{wallet.hideBalances ? "••••" : tx.amountLabel}</Figure>
        <Figure variant="caption" muted style={styles.changeAlign}>
          {wallet.hideBalances ? "" : wallet.fmtSigned(tx.valueUSD)}
        </Figure>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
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
    marginLeft: 4,
  },
  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 16,
    gap: 12,
  },
  flex: { flex: 1 },
  description: { marginTop: 4 },
  control: { flexShrink: 0 },
  navRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 16,
    gap: 12,
    borderRadius: 12,
  },
  assetTile: {
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  sparkRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 4,
  },
  sparkBar: {
    flex: 1,
    borderRadius: 3,
    minHeight: 4,
  },
  sparkScale: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 8,
  },
  valueCol: { alignItems: "flex-end", gap: 4 },
  changeAlign: { textAlign: "right" },
  changeText: { flexDirection: "row", alignItems: "center", gap: 2 },
  txRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 16,
    gap: 12,
    borderRadius: 12,
  },
  factRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    paddingHorizontal: 16,
    gap: 16,
  },
  factValue: { textAlign: "right" },
  statusLine: { flexDirection: "row", alignItems: "center", gap: 8 },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  emptyState: { alignItems: "center", paddingVertical: 24, gap: 12 },
  emptyText: { textAlign: "center" },
});
