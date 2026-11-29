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
import { router } from "expo-router";
import {
  colors,
  Badge,
  Card,
  IconButton,
  SegmentedControl,
  Separator,
  Text,
  type TextProps,
} from "glacia-native";
import { HugeiconsIcon } from "@hugeicons/react-native";
import ChevronRightIcon from "@hugeicons/core-free-icons/ChevronRightIcon";
import FavouriteIcon from "@hugeicons/core-free-icons/FavouriteIcon";
import ShoppingCart01Icon from "@hugeicons/core-free-icons/ShoppingCart01Icon";
import { useShop, type BackdropMode, type OrderStatus } from "./state";
import { finishOf, type Product } from "./data";

/* ------------------------------------------------------------------ */
/*  Theme tokens — one graphite/warm ramp, one clay accent.            */
/*  The shop is photography-led: open layouts, hairlines, no Card     */
/*  around every tile. Glass lives only where translucency helps —    */
/*  the floating TabBar and the controls over product photos.          */
/* ------------------------------------------------------------------ */

export const MONO = Platform.OS === "ios" ? "Menlo" : "monospace";

/** Fired clay. Deeper on light surfaces for contrast. */
export function accentColor(mode: BackdropMode): string {
  return mode === "light" ? "#9e4a26" : "#d98a5f";
}

/** Restrained semantic dot colours for order status — the word carries
 *  the meaning, the dot only marks it. Same on all three backgrounds. */
export function statusColor(status: OrderStatus): string {
  switch (status) {
    case "Processing":
      return "#c98a2d";
    case "Shipped":
      return "#5b8bc0";
    case "Delivered":
      return "#5a9a6a";
  }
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
/* ------------------------------------------------------------------ */

export function T({ style, ...rest }: TextProps) {
  const { darkMode } = useShop();
  return <Text isDark={darkMode} style={style} {...rest} />;
}

/* ------------------------------------------------------------------ */
/*  Figure — a money amount set as a figure: mono, tabular, so every   */
/*  price and total lines up. The shop's signature type treatment.     */
/* ------------------------------------------------------------------ */

export function Figure({
  value,
  variant = "body",
  muted,
  style,
}: {
  value: number;
  variant?: TextProps["variant"];
  muted?: boolean;
  style?: StyleProp<TextStyle>;
}) {
  return (
    <T variant={variant} muted={muted} style={[styles.figure, style]}>
      {money(value)}
    </T>
  );
}

/* ------------------------------------------------------------------ */
/*  Backdrop — the three backgrounds, and nothing else.                */
/*  Dark: graphite #141415. Light: broken white #f7f4ee.               */
/*  Photo: the palm photo, full-bleed, under a neutral scrim.         */
/* ------------------------------------------------------------------ */

export function Backdrop() {
  const { backdrop } = useShop();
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
  const { backdrop, setBackdrop, darkMode } = useShop();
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
/*  List vocabulary shared by the screens.                             */
/* ------------------------------------------------------------------ */

export function SectionTitle({ children }: { children: ReactNode }) {
  return (
    <T variant="label" muted style={styles.sectionTitle}>
      {children}
    </T>
  );
}

/** The one Card left in the template: the order-confirmation receipt,
 *  a grouped surface the way a wallet receipt is. Everything else is
 *  open rows separated by hairlines. */
export function ListCard({
  children,
  style,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const { darkMode } = useShop();
  return (
    <Card isDark={darkMode} padding={8} style={style}>
      {children}
    </Card>
  );
}

export function RowSeparator() {
  const { darkMode } = useShop();
  return <Separator isDark={darkMode} inset={16} />;
}

/**
 * OpenList — an open list: rows separated by hairlines, no Card around
 * them. For content lists (products, cart lines, orders, favourites)
 * where a Card per item would be repetitive.
 */
export function OpenList({ children }: { children: ReactNode }) {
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
  const { darkMode } = useShop();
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

/** An open empty state: one muted icon, a heading, a line of help,
 *  and whatever action the screen passes in. */
export function EmptyState({
  icon,
  title,
  body,
  children,
}: {
  icon: ReactNode;
  title: string;
  body: string;
  children?: ReactNode;
}) {
  return (
    <View style={styles.empty}>
      <View style={styles.emptyIcon}>{icon}</View>
      <T variant="heading">{title}</T>
      <T variant="body" muted style={styles.emptyText}>
        {body}
      </T>
      {children}
    </View>
  );
}

/* ------------------------------------------------------------------ */
/*  ProductVisual — the product photo. The product's bundled photo     */
/*  fills the frame; without one, the finish's flat toned colour       */
/*  field and the product's initial carry the tile. The badge shows    */
/*  only where a screen asks for it (hero, detail) — never on every   */
/*  grid tile.                                                         */
/* ------------------------------------------------------------------ */

export function ProductVisual({
  product,
  finish,
  height = 120,
  radius = 16,
  showBadge,
}: {
  product: Product;
  /** Finish name; defaults to the product's first finish. */
  finish?: string;
  height?: number;
  radius?: number;
  /** Show the New / Sale / Bestseller word. Off by default. */
  showBadge?: boolean;
}) {
  const { darkMode } = useShop();
  const { tone } = finishOf(product, finish ?? product.finishes[0].name);
  return (
    <View style={{ height, borderRadius: radius, overflow: "hidden", backgroundColor: tone }}>
      {product.image ? (
        <Image
          source={product.image}
          style={[StyleSheet.absoluteFill, { width: "100%", height: "100%" }]}
          resizeMode="cover"
        />
      ) : (
        <View style={styles.visualCenter}>
          <Text isDark={darkMode} variant="title" style={styles.visualInitial}>
            {product.name.charAt(0)}
          </Text>
        </View>
      )}
      {showBadge && product.badge ? (
        <View style={styles.visualBadge}>
          <Badge tone="muted" isDark={darkMode}>
            {product.badge}
          </Badge>
        </View>
      ) : null}
    </View>
  );
}

/* ------------------------------------------------------------------ */
/*  HeartButton — favourite toggle used on tiles, rows and detail.     */
/*  The one place the clay accent lives in the chrome.                 */
/* ------------------------------------------------------------------ */

export function HeartButton({ productId, size = "md" }: { productId: string; size?: "sm" | "md" }) {
  const shop = useShop();
  const active = shop.isFavourite(productId);
  return (
    <IconButton
      accessibilityLabel={active ? "Remove from favourites" : "Add to favourites"}
      onPress={() => shop.toggleFavourite(productId)}
      isDark={shop.darkMode}
      size={size}
      icon={
        <HugeiconsIcon icon={FavouriteIcon}
          size={20}
          color={active ? accentColor(shop.backdrop) : shop.darkMode ? colors.dark.foreground : colors.light.foreground}
          fill={active ? accentColor(shop.backdrop) : "transparent"}
        />
      }
    />
  );
}

/* ------------------------------------------------------------------ */
/*  CartButton — header cart icon with the live item count.            */
/* ------------------------------------------------------------------ */

export function CartButton() {
  const shop = useShop();
  return (
    <View>
      <IconButton
        accessibilityLabel={`Cart, ${shop.cartCount} items`}
        onPress={() => router.push("/templates/shop/cart")}
        isDark={shop.darkMode}
        icon={<HugeiconsIcon icon={ShoppingCart01Icon} size={20} color={shop.darkMode ? colors.dark.foreground : colors.light.foreground} />}
      />
      {shop.cartCount > 0 ? (
        <View style={styles.cartCount}>
          <Badge tone="fill" isDark={shop.darkMode}>
            {`${shop.cartCount}`}
          </Badge>
        </View>
      ) : null}
    </View>
  );
}

/* ------------------------------------------------------------------ */
/*  Price — the price as a tabular figure, with an optional            */
/*  struck-through compare-at figure beside it.                        */
/* ------------------------------------------------------------------ */

export function Price({
  product,
  variant = "body",
}: {
  product: Product;
  variant?: TextProps["variant"];
}) {
  return (
    <View style={styles.priceRow}>
      <Figure value={product.price} variant={variant} />
      {product.compareAt ? (
        <Figure value={product.compareAt} variant="caption" muted style={styles.compareAt} />
      ) : null}
    </View>
  );
}

/* ------------------------------------------------------------------ */
/*  ProductTile — the open product tile used on Home, Shop, search     */
/*  and related rows. No Card: the photo carries the tile, the name,   */
/*  meta and price sit underneath in open type, and the heart floats   */
/*  on the photo as glass.                                             */
/* ------------------------------------------------------------------ */

export function ProductTile({
  product,
  width,
}: {
  product: Product;
  width?: number;
}) {
  return (
    <Pressable
      onPress={() => router.push(`/templates/shop/product/${product.id}`)}
      accessibilityRole="button"
      accessibilityLabel={`${product.name}, view details`}
      style={width ? { width } : styles.tile}
    >
      <View>
        <ProductVisual product={product} height={148} radius={16} />
        <View style={styles.tileHeart}>
          <HeartButton productId={product.id} size="sm" />
        </View>
      </View>
      <View style={styles.tileBody}>
        <T variant="body" numberOfLines={2}>
          {product.name}
        </T>
        <T variant="caption" muted>
          {product.category} · {product.rating.toFixed(1)} ({product.reviews})
        </T>
        <Price product={product} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  screenContent: {
    paddingHorizontal: 24,
    paddingTop: 112,
    paddingBottom: 28,
  },
  screenSubtitle: { marginTop: 4 },
  screenBody: { marginTop: 28, gap: 32 },
  sectionTitle: {
    marginBottom: 10,
    marginLeft: 4,
  },
  flex: { flex: 1 },
  description: { marginTop: 4 },
  control: { flexShrink: 0 },
  figure: {
    fontFamily: MONO,
    fontVariant: ["tabular-nums"],
  },
  compareAt: { textDecorationLine: "line-through" },
  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    gap: 16,
  },
  navRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    gap: 8,
    borderRadius: 12,
  },
  empty: {
    alignItems: "center",
    paddingVertical: 32,
    gap: 8,
  },
  emptyIcon: { marginBottom: 4, opacity: 0.55 },
  emptyText: { textAlign: "center", lineHeight: 22, marginBottom: 8 },
  visualCenter: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: "center",
    justifyContent: "center",
  },
  visualInitial: {
    color: "rgba(255,255,255,0.55)",
    fontSize: 44,
    fontWeight: "600",
  },
  visualBadge: {
    position: "absolute",
    top: 8,
    left: 8,
  },
  cartCount: {
    position: "absolute",
    top: -4,
    right: -4,
  },
  priceRow: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 8,
  },
  tile: { flex: 1 },
  tileHeart: {
    position: "absolute",
    top: 8,
    right: 8,
  },
  tileBody: { marginTop: 10, gap: 3 },
});
