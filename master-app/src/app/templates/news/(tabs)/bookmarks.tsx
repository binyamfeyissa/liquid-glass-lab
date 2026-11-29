import React from "react";
import { StyleSheet, View } from "react-native";
import { router } from "expo-router";
import {
  colors,
  Button, IconButton
} from "glacia-native";
import { HugeiconsIcon } from "@hugeicons/react-native";
import Bookmark01Icon from "@hugeicons/core-free-icons/Bookmark01Icon";
import Cancel01Icon from "@hugeicons/core-free-icons/Cancel01Icon";
import { ARTICLES } from "../data";
import { useSignal } from "../state";
import { EmptyState, RuledList, Screen, StoryRow, accentFor } from "../ui";

export default function BookmarksScreen() {
  const { darkMode, bookmarkIds, toggleBookmark } = useSignal();
  const saved = ARTICLES.filter((a) => bookmarkIds.includes(a.id)).sort(
    (a, b) => a.minutesAgo - b.minutesAgo,
  );

  return (
    <Screen belowTabBar
      title="Bookmarks"
      subtitle={
        saved.length === 0
          ? "Stories you save for later collect here"
          : `${saved.length} ${saved.length === 1 ? "story" : "stories"} saved for later`
      }
    >
      {saved.length === 0 ? (
        <EmptyState
          icon={Bookmark01Icon}
          title="No bookmarks yet"
          text="Open any story and tap Save to keep it here — for the train, the queue, or Sunday morning"
        >
          <Button
            isDark={darkMode}
            accessibilityLabel="Browse top stories"
            variant="filled"
            tint={accentFor(darkMode)}
            onPress={() => router.replace("/templates/news/(tabs)")}
          >
            Browse top stories
          </Button>
        </EmptyState>
      ) : (
        <RuledList>
          {saved.map((article) => (
            <View key={article.id} style={styles.rowWithRemove}>
              <View style={styles.rowGrow}>
                <StoryRow article={article} />
              </View>
              <IconButton
                accessibilityLabel={`Remove bookmark for ${article.headline}`}
                isDark={darkMode}
                onPress={() => toggleBookmark(article.id)}
                icon={<HugeiconsIcon icon={Cancel01Icon} size={18} color={darkMode ? colors.dark.foreground : colors.light.foreground} />}
              />
            </View>
          ))}
        </RuledList>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  rowWithRemove: {
    flexDirection: "row",
    alignItems: "center",
    paddingRight: 4,
  },
  rowGrow: { flex: 1 },
});
