import React, { useMemo, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { useRouter } from "expo-router";
import { colors, Chip, Input } from "glacia-native";
import { HugeiconsIcon } from "@hugeicons/react-native";
import ChevronRightIcon from "@hugeicons/core-free-icons/ChevronRightIcon";
import Search01Icon from "@hugeicons/core-free-icons/Search01Icon";
import { ARTISTS, GENRES, TRACKS, artistOf } from "../data";
import { useTunes } from "../state";
import {
  Artwork,
  EmptyState,
  Figure,
  Ruled,
  Screen,
  SectionTitle,
  Serif,
  T,
  TrackRow,
  pressedColor,
} from "../ui";

export default function SearchScreen() {
  const tunes = useTunes();
  const router = useRouter();
  const { darkMode } = tunes;
  const [query, setQuery] = useState("");
  const [genre, setGenre] = useState("All");

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return TRACKS.filter((track) => {
      if (genre !== "All" && track.genre !== genre) return false;
      if (!q) return true;
      const artist = artistOf(track).name.toLowerCase();
      return (
        track.title.toLowerCase().includes(q) ||
        track.album.toLowerCase().includes(q) ||
        track.genre.toLowerCase().includes(q) ||
        artist.includes(q)
      );
    });
  }, [query, genre]);

  const resultIds = results.map((t) => t.id);
  const searching = query.trim().length > 0;
  const q = query.trim().toLowerCase();

  // Result types, from the same query — artists and albums first, then tracks.
  const artistResults = searching
    ? ARTISTS.filter((a) => a.name.toLowerCase().includes(q))
    : [];
  const albumResults = useMemo(() => {
    if (!searching) return [];
    const seen = new Map<string, (typeof TRACKS)[number]>();
    for (const track of TRACKS) {
      if (
        track.album.toLowerCase().includes(q) &&
        !seen.has(track.album)
      ) {
        seen.set(track.album, track);
      }
    }
    return [...seen.values()];
  }, [searching, q]);
  const albumTrackIds = (album: string) =>
    TRACKS.filter((t) => t.album === album).map((t) => t.id);
  const nothingFound =
    searching && artistResults.length === 0 && albumResults.length === 0 && results.length === 0;

  return (
    <Screen belowTabBar title="Search" subtitle="Every track in the Waveform catalogue">
      <Input
        value={query}
        onChangeText={setQuery}
        placeholder="Songs, artists, albums"
        accessibilityLabel="Search the catalogue"
        returnKeyType="search"
        onSubmitEditing={() => tunes.recordSearch(query)}
        isDark={darkMode}
        prefix={
          <HugeiconsIcon
            icon={Search01Icon}
            size={18}
            color={darkMode ? colors.dark.muted : colors.light.muted}
          />
        }
      />

      {/* Recent searches — recorded when a search is submitted. */}
      {!searching && tunes.recentSearches.length > 0 ? (
        <View>
          <SectionTitle>Recent searches</SectionTitle>
          <View style={styles.chipWrap}>
            {tunes.recentSearches.map((term) => (
              <Chip
                key={term}
                label={term}
                isDark={darkMode}
                onPress={() => setQuery(term)}
              />
            ))}
          </View>
        </View>
      ) : null}

      {/* Genre filter */}
      <View>
        <SectionTitle>Genre</SectionTitle>
        <View style={styles.chipWrap}>
          {GENRES.map((g) => (
            <Chip
              key={g}
              label={g}
              isDark={darkMode}
              selected={genre === g}
              onSelectedChange={(selected) => {
                if (selected) setGenre(g);
              }}
            />
          ))}
        </View>
      </View>

      {nothingFound ? (
        <EmptyState
          title="Nothing matches that search"
          hint="Try an artist like Nova Reyes, or clear the genre filter"
        />
      ) : (
        <>
          {artistResults.length > 0 ? (
            <View>
              <SectionTitle>Artists</SectionTitle>
              <Ruled>
                {artistResults.map((artist) => (
                  <Pressable
                    key={artist.id}
                    onPress={() => router.push(`/templates/tunes/artist/${artist.id}`)}
                    accessibilityRole="button"
                    accessibilityLabel={`Open artist ${artist.name}`}
                    style={({ pressed }) => [
                      styles.resultRow,
                      pressed && { backgroundColor: pressedColor(darkMode) },
                    ]}
                  >
                    <Artwork
                      title={artist.name}
                      colors={artist.colors}
                      size={48}
                      radius={24}
                      image={artist.image}
                    />
                    <View style={styles.flex}>
                      <Serif variant="body" numberOfLines={1}>
                        {artist.name}
                      </Serif>
                      <T variant="caption" muted style={styles.sub}>
                        Artist · {artist.listeners} monthly listeners
                      </T>
                    </View>
                    <HugeiconsIcon
                      icon={ChevronRightIcon}
                      size={18}
                      color={darkMode ? colors.dark.muted : colors.light.muted}
                    />
                  </Pressable>
                ))}
              </Ruled>
            </View>
          ) : null}

          {albumResults.length > 0 ? (
            <View>
              <SectionTitle>Albums</SectionTitle>
              <Ruled>
                {albumResults.map((track) => {
                  const ids = albumTrackIds(track.album);
                  return (
                    <Pressable
                      key={track.album}
                      onPress={() => tunes.playTrack(track.id, ids)}
                      accessibilityRole="button"
                      accessibilityLabel={`Play album ${track.album}`}
                      style={({ pressed }) => [
                        styles.resultRow,
                        pressed && { backgroundColor: pressedColor(darkMode) },
                      ]}
                    >
                      <Artwork
                        title={track.album}
                        colors={track.colors}
                        size={48}
                        image={track.image}
                      />
                      <View style={styles.flex}>
                        <Serif variant="body" numberOfLines={1}>
                          {track.album}
                        </Serif>
                        <T variant="caption" muted style={styles.sub}>
                          Album · {artistOf(track).name} · {track.year}
                        </T>
                      </View>
                      <Figure variant="caption" muted>
                        {ids.length} tracks
                      </Figure>
                    </Pressable>
                  );
                })}
              </Ruled>
            </View>
          ) : null}

          <View>
            <SectionTitle>
              {searching || genre !== "All"
                ? `${results.length} result${results.length === 1 ? "" : "s"}`
                : "Browse all"}
            </SectionTitle>
            {results.length === 0 ? (
              <EmptyState
                title="No tracks in this genre"
                hint="Try another genre, or clear the filter"
              />
            ) : (
              <Ruled>
                {results.map((track) => (
                  <TrackRow key={track.id} track={track} contextIds={resultIds} showPlays />
                ))}
              </Ruled>
            )}
          </View>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  sub: { marginTop: 4 },
  chipWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  resultRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 4,
    gap: 12,
    borderRadius: 12,
  },
});
