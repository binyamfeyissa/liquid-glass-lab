import React from "react";
import { Image, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  Avatar, Button, IconButton, colors
} from "glacia-native";
import { HugeiconsIcon } from "@hugeicons/react-native";
import ChevronLeftIcon from "@hugeicons/core-free-icons/ChevronLeftIcon";
import PlayIcon from "@hugeicons/core-free-icons/PlayIcon";
import { TRACKS, artistById } from "../data";
import { useTunes } from "../state";
import {
  Artwork,
  Figure,
  Ruled,
  SectionTitle,
  Serif,
  T,
  TrackRow,
  accentColor,
} from "../ui";

/**
 * Artist page: header with listener count and bio, the artist's top
 * tracks (by catalogue plays order — fixtures are listed most-played
 * first per artist), and their albums as composed-art cards.
 */
export default function ArtistScreen() {
  const tunes = useTunes();
  const router = useRouter();
  const { darkMode, backdrop } = tunes;
  const accent = accentColor(backdrop);
  const { id } = useLocalSearchParams<{ id: string }>();

  const artist = id ? artistById(id) : null;
  if (!artist || artist.id !== id) {
    return (
      <View style={styles.emptyWrap}>
        <T variant="title">Artist not found</T>
        <Button
          accessibilityLabel="Back"
          onPress={() => router.back()}
          isDark={darkMode}
          style={styles.emptyButton}
        >
          Back
        </Button>
      </View>
    );
  }

  const artistTracks = TRACKS.filter((t) => t.artistId === artist.id);
  const trackIds = artistTracks.map((t) => t.id);
  const albums = [...new Set(artistTracks.map((t) => t.album))].map(
    (album) => {
      const first = artistTracks.find((t) => t.album === album)!;
      return {
        name: album,
        year: first.year,
        colors: first.colors,
        image: first.image,
        count: artistTracks.filter((t) => t.album === album).length,
        firstTrackId: first.id,
      };
    },
  );

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <IconButton
          accessibilityLabel="Back"
          onPress={() => router.back()}
          isDark={darkMode}
          icon={<HugeiconsIcon icon={ChevronLeftIcon} size={20} color={darkMode ? colors.dark.foreground : colors.light.foreground} />}
        />
      </View>

      {/* Artist header — open: circular portrait, name, listeners, bio. */}
      <View style={styles.artistHead}>
        {artist.image ? (
          <Image
            source={artist.image}
            resizeMode="cover"
            style={styles.portrait}
          />
        ) : (
          <Avatar name={artist.name} size="lg" isDark={darkMode} />
        )}
        <Serif variant="title" style={styles.artistName}>
          {artist.name}
        </Serif>
        <View style={styles.listeners}>
          <Figure variant="caption">{artist.listeners}</Figure>
          <T variant="caption" muted>
            monthly listeners
          </T>
        </View>
        <T variant="body" muted style={styles.bio}>
          {artist.bio}
        </T>
        <Button
          accessibilityLabel={`Play top tracks by ${artist.name}`}
          onPress={() => tunes.playTrack(trackIds[0], trackIds)}
          isDark={darkMode}
          variant="filled"
          tint={accent}
          icon={<HugeiconsIcon icon={PlayIcon} size={18} color="#ffffff" />}
          style={styles.playTop}
        >
          Play top tracks
        </Button>
      </View>

      {/* Top tracks */}
      <View style={styles.block}>
        <SectionTitle>Top tracks</SectionTitle>
        <Ruled>
          {artistTracks.map((track) => (
            <TrackRow key={track.id} track={track} contextIds={trackIds} showPlays />
          ))}
        </Ruled>
      </View>

      {/* Albums — open tiles, no cards. */}
      <View style={styles.block}>
        <SectionTitle>Albums</SectionTitle>
        <View style={styles.albumGrid}>
          {albums.map((album) => (
            <Pressable
              key={album.name}
              onPress={() => tunes.playTrack(album.firstTrackId, trackIds)}
              accessibilityRole="button"
              accessibilityLabel={`Play ${album.name} by ${artist.name}`}
              style={styles.albumTile}
            >
              <Artwork title={album.name} colors={album.colors} size={164} radius={16} image={album.image} />
              <Serif variant="body" numberOfLines={1} style={styles.albumTitle}>
                {album.name}
              </Serif>
              <T variant="caption" muted>
                {album.year} · {album.count} tracks
              </T>
            </Pressable>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: {
    paddingHorizontal: 24,
    paddingTop: 112,
    paddingBottom: 32,
  },
  header: { marginBottom: 8 },
  flex: { flex: 1 },
  listeners: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 4,
    marginTop: 4,
  },
  artistHead: {
    alignItems: "center",
    gap: 4,
  },
  portrait: {
    width: 120,
    height: 120,
    borderRadius: 60,
    marginBottom: 12,
  },
  artistName: {
    textAlign: "center",
  },
  bio: { marginTop: 12, lineHeight: 20, textAlign: "center" },
  playTop: { marginTop: 16, alignSelf: "stretch" },
  block: { marginTop: 24 },
  albumGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  albumTile: {
    width: "48%",
    flexGrow: 1,
    gap: 4,
  },
  albumTitle: { marginTop: 8 },
  emptyWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 32,
    gap: 8,
  },
  emptyButton: { marginTop: 8 },
});
