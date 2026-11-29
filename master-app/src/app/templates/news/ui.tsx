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
import { router } from "expo-router";
import {
  colors,
  Badge,
  Card,
  SegmentedControl,
  Separator,
  Text,
  type TextProps,
} from "glacia-native";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react-native";
import ChevronRightIcon from "@hugeicons/core-free-icons/ChevronRightIcon";
import { useSignal, type BackdropMode } from "./state";
import type { Article } from "./data";

/* ------------------------------------------------------------------ */
/*  Faces and the one accent. Serif carries the headlines (Georgia     */
/*  on iOS, the platform serif on Android); mono carries every         */
/*  dateline figure. The red is a newspaper red — used rarely: the     */
/*  Live marker, the Top story kicker, the reading-progress rule,      */
/*  and the one primary button per screen.                             */
/* ------------------------------------------------------------------ */

export const MONO = Platform.OS === "ios" ? "Menlo" : "monospace";
export const SERIF =
  Platform.select({ ios: "Georgia", android: "serif", default: "Georgia" }) ??
  "Georgia";

/** Newspaper red: lighter on dark surfaces, deeper on broken white. */
export const accentFor = (darkMode: boolean) =>
  darkMode ? "#e0655a" : "#b3261e";

/** Mix a hex colour toward a target by ratio (0 = colour, 1 = target). */
function mixHex(hex: string, target: string, ratio: number): string {
  const parse = (h: string) => [
    parseInt(h.slice(1, 3), 16),
    parseInt(h.slice(3, 5), 16),
    parseInt(h.slice(5, 7), 16),
  ];
  const a = parse(hex);
  const b = parse(target);
  const c = a.map((v, i) => Math.round(v + (b[i] - v) * ratio));
  return `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
}

/** A story's cover plate: its hue mixed toward the mode neutral. */
export function plateColor(tint: string, darkMode: boolean): string {
  return darkMode
    ? mixHex(tint, "#232325", 0.55)
    : mixHex(tint, "#8a8578", 0.55);
}

/* ------------------------------------------------------------------ */
/*  T — Glacia Text threaded with the template's manual theme.         */
/* ------------------------------------------------------------------ */

export function T({ style, ...rest }: TextProps) {
  const { darkMode } = useSignal();
  return <Text isDark={darkMode} style={style} {...rest} />;
}

/* ------------------------------------------------------------------ */
/*  Figure — every dateline figure in the mono face: dates, times,     */
/*  reading minutes, market values. Tabular, so columns line up.       */
/* ------------------------------------------------------------------ */

export function Figure({ style, ...rest }: TextProps) {
  const { darkMode } = useSignal();
  return <Text isDark={darkMode} style={[styles.figure, style]} {...rest} />;
}

/* ------------------------------------------------------------------ */
/*  Headline — Glacia Text in the serif face: mastheads, headlines,    */
/*  section fronts. Hierarchy comes from size, not weight.             */
/* ------------------------------------------------------------------ */

export function Headline({ style, ...rest }: TextProps) {
  const { darkMode } = useSignal();
  return <Text isDark={darkMode} style={[styles.serif, style]} {...rest} />;
}

/* ------------------------------------------------------------------ */
/*  Backdrop — the three backgrounds, and nothing else.                */
/*  Dark: graphite #141415. Light: broken white #f7f4ee.               */
/*  Photo: the palm photo, full-bleed, under a neutral scrim.         */
/* ------------------------------------------------------------------ */

export function Backdrop() {
  const { backdrop } = useSignal();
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
  const { backdrop, setBackdrop, darkMode } = useSignal();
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
      <Headline variant="title">{title}</Headline>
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

export function ListCard({
  children,
  style,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const { darkMode } = useSignal();
  return (
    <Card isDark={darkMode} padding={8} style={style}>
      {children}
    </Card>
  );
}

/**
 * RuledList — the front page's ruled column: stories separated by
 * hairlines, no card, no container. Used for every story feed (Top,
 * For You, Bookmarks, Search results, Related). Settings groupings
 * keep ListCard; feeds stay open so the photography leads.
 */
export function RuledList({ children }: { children: ReactNode }) {
  const { darkMode } = useSignal();
  const items = React.Children.toArray(children);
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

export function RowSeparator() {
  const { darkMode } = useSignal();
  return <Separator isDark={darkMode} inset={16} />;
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
  const { darkMode } = useSignal();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={title}
      style={({ pressed }) => [
        styles.navRow,
        pressed && {
          backgroundColor: darkMode
            ? "rgba(255,255,255,0.08)"
            : "rgba(0,0,0,0.05)",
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
        <Figure variant="caption" muted style={styles.navDetail}>
          {detail}
        </Figure>
      ) : null}
      <HugeiconsIcon icon={ChevronRightIcon} size={18} color={darkMode ? colors.dark.muted : colors.light.muted} />
    </Pressable>
  );
}

/**
 * EmptyState — the one empty-state shape: a quiet muted Hugeicons
 * figure, a serif title, a plain explanation. No emoji, no decoration.
 */
export function EmptyState({
  icon,
  title,
  text,
  children,
}: {
  /** A Hugeicons icon (the 44pt figure, muted). */
  icon: IconSvgElement;
  title: string;
  text: string;
  children?: ReactNode;
}) {
  const { darkMode } = useSignal();
  return (
    <View style={styles.empty}>
      <HugeiconsIcon
        icon={icon}
        size={44}
        color={darkMode ? colors.dark.muted : colors.light.muted}
      />
      <Headline variant="heading" style={styles.emptyTitle}>
        {title}
      </Headline>
      <T variant="body" muted style={styles.emptyText}>
        {text}
      </T>
      {children}
    </View>
  );
}

/* ------------------------------------------------------------------ */
/*  CoverArt — the story's photograph, full-bleed when `bleed` is      */
/*  set (article cover, lead photo), otherwise a 16pt-radius plate     */
/*  inside the margins. Falls back to the flat tint plate + serif      */
/*  monogram only when no photo exists.                                */
/* ------------------------------------------------------------------ */

export function CoverArt({
  article,
  height = 120,
  large = false,
  image,
  bleed = false,
}: {
  article: Article;
  height?: number;
  large?: boolean;
  /** Bundled cover photo; when provided it replaces the flat plate.
      Falls back to article.image. */
  image?: number;
  /** Edge-to-edge: spans the full screen width, square corners, so
      the photograph — not a card — carries the story. */
  bleed?: boolean;
}) {
  const { darkMode } = useSignal();
  const photo = image ?? article.image;
  if (photo) {
    return (
      <View
        style={[
          styles.cover,
          bleed ? styles.coverBleed : null,
          { height },
        ]}
        accessibilityElementsHidden
        importantForAccessibility="no"
      >
        <Image source={photo} resizeMode="cover" style={StyleSheet.absoluteFill} />
      </View>
    );
  }
  return (
    <View
      style={[
        styles.cover,
        bleed ? styles.coverBleed : null,
        { height, backgroundColor: plateColor(article.tint, darkMode) },
      ]}
      accessibilityElementsHidden
      importantForAccessibility="no"
    >
      <Text
        style={[
          styles.coverMonogram,
          {
            fontSize: large ? 92 : 44,
            lineHeight: large ? 104 : 52,
            color: darkMode ? "#ededed" : "#fdfbf7",
          },
        ]}
      >
        {article.monogram}
      </Text>
    </View>
  );
}

/* ------------------------------------------------------------------ */
/*  StoryRow — one story in a ruled column. The photograph leads: a    */
/*  76pt photo thumb, a serif headline, a mono dateline. Read stories  */
/*  dim; a quiet "Saved" marks bookmarked stories. No chevron — the    */
/*  headline is the affordance, the way a paper's column is. The       */
/*  `feature` variant gives the feed's first story a wide photograph   */
/*  and its dek, so the column has a rhythm instead of identical rows. */
/* ------------------------------------------------------------------ */

export function StoryRow({
  article,
  reason,
  feature = false,
}: {
  article: Article;
  /** e.g. "Because you follow Tech" — shown on the For You feed. */
  reason?: string;
  /** Wide-photo treatment for the first story in a feed. */
  feature?: boolean;
}) {
  const { darkMode, isRead, isBookmarked } = useSignal();
  const read = isRead(article.id);
  const open = () => router.push(`/templates/news/article/${article.id}`);

  if (feature) {
    return (
      <Pressable
        onPress={open}
        accessibilityRole="button"
        accessibilityLabel={article.headline}
        style={({ pressed }) => [
          styles.featureRow,
          pressed && { opacity: 0.7 },
        ]}
      >
        <CoverArt article={article} height={180} />
        <View style={[styles.featureText, read && styles.readDim]}>
          <View style={styles.storyMetaRow}>
            <Figure variant="caption" muted>
              {article.topic} · {article.timeLabel}
            </Figure>
            {isBookmarked(article.id) ? (
              <T variant="caption" muted>
                Saved
              </T>
            ) : null}
            {read ? (
              <Badge tone="muted" isDark={darkMode}>
                Read
              </Badge>
            ) : null}
          </View>
          <Headline variant="heading" style={styles.featureHeadline}>
            {article.headline}
          </Headline>
          <T variant="body" muted numberOfLines={2} style={styles.featureDek}>
            {article.dek}
          </T>
          <Figure variant="caption" muted>
            {article.source} · {article.readMinutes} min read
          </Figure>
        </View>
      </Pressable>
    );
  }

  return (
    <Pressable
      onPress={open}
      accessibilityRole="button"
      accessibilityLabel={article.headline}
      style={({ pressed }) => [
        styles.storyRow,
        pressed && {
          backgroundColor: darkMode
            ? "rgba(255,255,255,0.08)"
            : "rgba(0,0,0,0.05)",
        },
      ]}
    >
      <View
        style={[
          styles.storyThumb,
          { backgroundColor: plateColor(article.tint, darkMode) },
        ]}
        accessibilityElementsHidden
        importantForAccessibility="no"
      >
        {article.image ? (
          <Image
            source={article.image}
            resizeMode="cover"
            style={StyleSheet.absoluteFill}
          />
        ) : (
          <Text
            style={[
              styles.storyThumbText,
              { color: darkMode ? "#ededed" : "#fdfbf7" },
            ]}
          >
            {article.monogram}
          </Text>
        )}
      </View>
      <View style={[styles.settingText, read && styles.readDim]}>
        <View style={styles.storyMetaRow}>
          <Figure variant="caption" muted>
            {article.topic} · {article.timeLabel}
          </Figure>
          {isBookmarked(article.id) ? (
            <T variant="caption" muted>
              Saved
            </T>
          ) : null}
          {read ? (
            <Badge tone="muted" isDark={darkMode}>
              Read
            </Badge>
          ) : null}
        </View>
        <Headline variant="body" style={styles.storyHeadline} numberOfLines={3}>
          {article.headline}
        </Headline>
        <Figure variant="caption" muted style={styles.settingDescription}>
          {article.source} · {article.readMinutes} min read
        </Figure>
        {reason ? (
          <T variant="caption" muted style={styles.storyReason}>
            {reason}
          </T>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  figure: {
    fontFamily: MONO,
    fontVariant: ["tabular-nums"],
  },
  serif: {
    fontFamily: SERIF,
  },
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
    marginLeft: 4,
  },
  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 16,
    gap: 16,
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
    paddingHorizontal: 16,
    gap: 12,
    borderRadius: 12,
  },
  navDetail: {
    flexShrink: 0,
  },
  empty: {
    alignItems: "center",
    paddingVertical: 36,
    paddingHorizontal: 12,
    gap: 12,
  },
  emptyTitle: { textAlign: "center" },
  emptyText: { textAlign: "center", marginBottom: 8 },
  cover: {
    borderRadius: 16,
    overflow: "hidden",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  /** Bleed: the photo spans the full screen width past the 24pt
   *  screen margins, with square corners. */
  coverBleed: {
    borderRadius: 0,
    marginHorizontal: -24,
  },
  coverMonogram: {
    fontFamily: SERIF,
    fontWeight: "600",
  },
  storyRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 16,
    paddingHorizontal: 4,
    gap: 16,
    borderRadius: 12,
  },
  storyThumb: {
    width: 76,
    height: 76,
    borderRadius: 12,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  storyThumbText: {
    fontFamily: SERIF,
    fontSize: 28,
    fontWeight: "600",
  },
  storyMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 4,
  },
  storyHeadline: {
    fontSize: 17,
    lineHeight: 23,
    fontWeight: "600",
  },
  storyReason: {
    marginTop: 4,
  },
  readDim: {
    opacity: 0.55,
  },
  featureRow: {
    paddingVertical: 16,
    gap: 12,
  },
  featureText: {
    gap: 6,
  },
  featureHeadline: {
    fontSize: 22,
    lineHeight: 28,
  },
  featureDek: {
    fontSize: 15,
    lineHeight: 22,
  },
});
