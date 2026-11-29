import React, { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { colors, Button, Chip, Separator } from "glacia-native";
import { HugeiconsIcon } from "@hugeicons/react-native";
import Search01Icon from "@hugeicons/core-free-icons/Search01Icon";

import { ARTICLES, TICKER, TOPICS, type Topic } from "../data";
import { useSignal } from "../state";
import {
  CoverArt,
  Figure,
  Headline,
  RuledList,
  StoryRow,
  T,
  accentFor,
} from "../ui";

/** Ticker headline i opens the story it summarises. */
const TICKER_LINKS = ["a1", "a8", "a6", "a2", "a4", "a12", "a3"];

function todayLabel(): string {
  return new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export default function TopScreen() {
  const { darkMode } = useSignal();
  const [topic, setTopic] = useState<Topic | "All">("All");

  const lead = ARTICLES.find((a) => a.lead) ?? ARTICLES[0];
  const feed = useMemo(() => {
    const sorted = [...ARTICLES].sort((a, b) => a.minutesAgo - b.minutesAgo);
    if (topic === "All") return sorted.filter((a) => a.id !== lead.id);
    return sorted.filter((a) => a.topic === topic);
  }, [topic, lead.id]);

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Masthead — dateline over the nameplate, a red rule under it */}
      <Figure variant="caption" muted>
        {todayLabel()}
      </Figure>
      <Headline variant="title" style={styles.masthead}>
        The Signal
      </Headline>
      <View
        style={[styles.rule, { backgroundColor: accentFor(darkMode) }]}
      />

      <View style={styles.actionRow}>
        <View style={styles.actionGrow}>
          <Button
            isDark={darkMode}
            accessibilityLabel="Open the morning briefing"
            variant="filled"
            tint={accentFor(darkMode)}
            onPress={() => router.push("/templates/news/briefing")}
          >
            Morning briefing
          </Button>
        </View>
        <View style={styles.actionGrow}>
          <Button
            isDark={darkMode}
            accessibilityLabel="Search stories"
            variant="glass"
            icon={<HugeiconsIcon icon={Search01Icon} size={18} color={darkMode ? colors.dark.foreground : colors.light.foreground} />}
            onPress={() => router.push("/templates/news/search")}
          >
            Search
          </Button>
        </View>
      </View>

      {/* Live ticker — one red dot, headlines in a quiet horizontal run */}
      <View style={styles.tickerWrap}>
        <View style={styles.liveMark}>
          <View
            style={[
              styles.liveDot,
              { backgroundColor: accentFor(darkMode) },
            ]}
          />
          <T variant="caption" style={{ color: accentFor(darkMode) }}>
            Live
          </T>
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tickerContent}
        >
          {TICKER.map((headline, i) => (
            <Pressable
              key={headline}
              onPress={() => router.push(`/templates/news/article/${TICKER_LINKS[i]}`)}
              accessibilityRole="button"
              accessibilityLabel={headline}
              style={styles.tickerItem}
            >
              <T variant="caption" numberOfLines={1}>
                {headline}
              </T>
            </Pressable>
          ))}
        </ScrollView>
      </View>
      <Separator isDark={darkMode} inset={0} />

      {/* Lead story — the photograph bleeds edge to edge, the headline
          sits below it in large serif. No card around the story. */}
      <Pressable
        onPress={() => router.push(`/templates/news/article/${lead.id}`)}
        accessibilityRole="button"
        accessibilityLabel={lead.headline}
        style={({ pressed }) => [pressed && { opacity: 0.7 }]}
      >
        <CoverArt article={lead} height={220} large bleed image={lead.image} />
        <View style={styles.leadBody}>
          <View style={styles.leadKicker}>
            <T variant="caption" style={{ color: accentFor(darkMode) }}>
              Top story
            </T>
            <T variant="caption" muted>
              {lead.topic}
            </T>
          </View>
          <Headline variant="heading" style={styles.leadHeadline}>
            {lead.headline}
          </Headline>
          <T variant="body" muted>
            {lead.dek}
          </T>
          <Figure variant="caption" muted style={styles.leadMeta}>
            {lead.source} · {lead.author} · {lead.timeLabel} ·{" "}
            {lead.readMinutes} min read
          </Figure>
        </View>
      </Pressable>

      {/* Topic filter */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipRow}
      >
        <Chip
          label="All"
          selected={topic === "All"}
          onPress={() => setTopic("All")}
          isDark={darkMode}
        />
        {TOPICS.map((t) => (
          <Chip
            key={t}
            label={t}
            selected={topic === t}
            onPress={() => setTopic(t)}
            isDark={darkMode}
          />
        ))}
      </ScrollView>

      {/* Feed — a ruled column; the first story gets the wide-photo
          feature treatment so the column has a rhythm. */}
      {feed.length === 0 ? (
        <View style={styles.empty}>
          <T variant="body" muted>
            No stories in this topic yet today.
          </T>
        </View>
      ) : (
        <RuledList>
          {feed.map((article, i) => (
            <StoryRow key={article.id} article={article} feature={i === 0} />
          ))}
        </RuledList>
      )}

      <T variant="caption" muted style={styles.foot}>
        The Signal — every story is a fictional fixture written for this
        template
      </T>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: {
    paddingHorizontal: 24,
    paddingTop: 112,
    paddingBottom: 128,
    gap: 20,
  },
  masthead: { marginTop: 4, fontSize: 34, lineHeight: 40 },
  /** The nameplate's red rule: 48pt long, 2pt high. */
  rule: { width: 48, height: 2, borderRadius: 1, marginTop: -8 },
  actionRow: { flexDirection: "row", gap: 12 },
  actionGrow: { flex: 1 },
  tickerWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  liveMark: { flexDirection: "row", alignItems: "center", gap: 6 },
  liveDot: { width: 6, height: 6, borderRadius: 3 },
  tickerContent: { gap: 16, paddingRight: 8, alignItems: "center" },
  tickerItem: { maxWidth: 260 },
  leadBody: { paddingTop: 16, gap: 8 },
  leadKicker: { flexDirection: "row", gap: 8 },
  leadHeadline: { fontSize: 26, lineHeight: 32 },
  leadMeta: { marginTop: 4 },
  chipRow: { gap: 8, paddingRight: 8 },
  empty: { padding: 20, alignItems: "center" },
  foot: { textAlign: "center" },
});
