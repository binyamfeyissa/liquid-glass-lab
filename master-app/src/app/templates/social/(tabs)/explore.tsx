import React, { useMemo, useState } from "react";
import { Image, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import {
  colors,
  Avatar, Chip, Field, Input
} from "glacia-native";
import { HugeiconsIcon } from "@hugeicons/react-native";
import ChevronRightIcon from "@hugeicons/core-free-icons/ChevronRightIcon";
import { ME_ID, useSocial } from "../state";
import { PostCard, SectionTitle, T, hairlineColor, pressedFill } from "../ui";

export default function ExploreScreen() {
  const social = useSocial();
  const [query, setQuery] = useState("");
  const [tag, setTag] = useState<string | null>(null);

  const tags = useMemo(() => {
    const all = social.posts.map((p) => p.tag).filter(Boolean) as string[];
    return Array.from(new Set(all));
  }, [social.posts]);

  const q = query.trim().toLowerCase();

  const people = useMemo(() => {
    if (!q) return social.users.filter((u) => u.id !== ME_ID).slice(0, 4);
    return social.users.filter(
      (u) =>
        u.id !== ME_ID &&
        (u.name.toLowerCase().includes(q) || u.handle.toLowerCase().includes(q)),
    );
  }, [q, social.users]);

  const posts = useMemo(() => {
    let list = social.posts;
    if (tag) list = list.filter((p) => p.tag === tag);
    if (q) {
      list = list.filter(
        (p) =>
          p.text.toLowerCase().includes(q) ||
          (p.tag ?? "").includes(q) ||
          social.userById(p.authorId).name.toLowerCase().includes(q),
      );
    }
    return list;
  }, [q, tag, social.posts, social.userById]);

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <T variant="title">Explore</T>

      <Field label="Search" isDark={social.darkMode}>
        <Input
          value={query}
          onChangeText={setQuery}
          placeholder="People, posts, #tags"
          accessibilityLabel="Search Orbit"
          isDark={social.darkMode}
        />
      </Field>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chips}
      >
        <Chip
          label="All tags"
          selected={tag === null}
          onPress={() => setTag(null)}
          isDark={social.darkMode}
        />
        {tags.map((t) => (
          <Chip
            key={t}
            label={`#${t}`}
            selected={tag === t}
            onPress={() => setTag(tag === t ? null : t)}
            isDark={social.darkMode}
          />
        ))}
      </ScrollView>

      {people.length > 0 ? (
        <View>
          <SectionTitle>People</SectionTitle>
          <View style={styles.people}>
            {people.map((user, i) => (
              <React.Fragment key={user.id}>
                {i > 0 ? <View style={[styles.rule, { backgroundColor: hairlineColor(social.backdrop) }]} /> : null}
                <Pressable
                  onPress={() => router.push(`/templates/social/user/${user.id}`)}
                  accessibilityRole="button"
                  accessibilityLabel={`${user.name}'s profile`}
                  style={({ pressed }) => [
                    styles.person,
                    pressed && { backgroundColor: pressedFill(social.backdrop) },
                  ]}
                >
                  <Avatar name={user.name} source={user.image} size="md" isDark={social.darkMode} />
                  <View style={styles.flex1}>
                    <T variant="body">{user.name}</T>
                    <T variant="caption" muted numberOfLines={1}>
                      {user.handle} · {user.bio}
                    </T>
                  </View>
                  <HugeiconsIcon icon={ChevronRightIcon} size={18} color={social.darkMode ? colors.dark.muted : colors.light.muted} />
                </Pressable>
              </React.Fragment>
            ))}
          </View>
        </View>
      ) : null}

      {!q && !tag && (
        <View>
          <SectionTitle>Photos</SectionTitle>
          <View style={styles.photoGrid}>
            {social.posts
              .filter((p) => p.image)
              .map((post) => (
                <Pressable
                  key={post.id}
                  onPress={() => router.push(`/templates/social/post/${post.id}`)}
                  accessibilityRole="button"
                  accessibilityLabel={`Open post by ${social.userById(post.authorId).name}`}
                  style={styles.photoTile}
                >
                  <Image source={post.image!} style={styles.photoImage} resizeMode="cover" />
                </Pressable>
              ))}
          </View>
        </View>
      )}

      <View>
        <SectionTitle>
          {tag ? `Posts in #${tag}` : q ? "Matching posts" : "Trending posts"}
        </SectionTitle>
        {posts.length === 0 ? (
          <T variant="body" muted style={styles.empty}>
            Nothing matches that yet
          </T>
        ) : (
          <View style={styles.posts}>
            {posts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: {
    paddingHorizontal: 24,
    paddingTop: 112,
    paddingBottom: 128,
    gap: 16,
  },
  flex1: { flex: 1 },
  chips: { gap: 8, paddingRight: 8 },
  rule: { height: 1, marginLeft: 56 },
  people: { gap: 0 },
  person: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 12,
  },
  photoGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  photoTile: {
    width: "48%",
    flexGrow: 1,
    aspectRatio: 1,
    borderRadius: 12,
    overflow: "hidden",
  },
  photoImage: { width: "100%", height: "100%" },
  posts: { gap: 28 },
  empty: { paddingHorizontal: 8 },
});
