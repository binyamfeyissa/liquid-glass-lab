import React from "react";
import { Image, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { useRouter } from "expo-router";
import { Button, colors } from "glacia-native";
import { HugeiconsIcon } from "@hugeicons/react-native";
import FavouriteIcon from "@hugeicons/core-free-icons/FavouriteIcon";
import PlayIcon from "@hugeicons/core-free-icons/PlayIcon";
import { ARTISTS, TRACKS, artistOf, formatTime, trackById } from "../data";
import { useTunes } from "../state";
import {
  Artwork,
  Figure,
  Ruled,
  Screen,
  SectionTitle,
  Serif,
  T,
  TrackRow,
  accentColor,
} from "../ui";

export default function HomeScreen() {
  const tunes = useTunes();
  const router = useRouter();
  const { backdrop } = tunes;
  const accent = accentColor(backdrop);

  const recent = tunes.recentTrackIds.slice(0, 6).map(trackById);
  const newReleases = [...TRACKS]
    .sort((a, b) => b.year - a.year)
    .slice(0, 5);
  const newReleaseIds = newReleases.map((t) => t.id);
  const featured = newReleases[0];
  const featuredArtist = artistOf(featured);
  const featuredLiked = tunes.isLiked(featured.id);

  return (
    <Screen belowTabBar
      title="Waveform"
      subtitle="Recent listening, playlists and new releases"
    >
      {/* Featured — the newest release, full-width artwork, open. */}
      <View>
        <SectionTitle>Featured</SectionTitle>
        <Pressable
          onPress={() => tunes.playTrack(featured.id, newReleaseIds)}
          accessibilityRole="button"
          accessibilityLabel={`Play ${featured.title} by ${featuredArtist.name}`}
        >
          {featured.image ? (
            <Image
              source={featured.image}
              resizeMode="cover"
              style={styles.heroArt}
            />
          ) : (
            <Artwork title={featured.title} colors={featured.colors} size={280} radius={20} />
          )}
        </Pressable>
        <Serif variant="title" numberOfLines={1} style={styles.heroTitle}>
          {featured.title}
        </Serif>
        <T variant="body" muted style={styles.heroMeta}>
          {featuredArtist.name} · {featured.album}
        </T>
        <Figure variant="caption" muted style={styles.heroMeta}>
          {featured.year} · {featured.genre} · {formatTime(featured.duration)} ·{" "}
          {featured.plays} plays
        </Figure>
        <View style={styles.heroActions}>
          <Button
            accessibilityLabel={`Play ${featured.title}`}
            onPress={() => tunes.playTrack(featured.id, newReleaseIds)}
            isDark={tunes.darkMode}
            variant="filled"
            tint={accent}
            icon={<HugeiconsIcon icon={PlayIcon} size={18} color="#ffffff" />}
          >
            Play
          </Button>
          <Button
            accessibilityLabel={
              featuredLiked ? `Unlike ${featured.title}` : `Like ${featured.title}`
            }
            onPress={() => tunes.toggleLike(featured.id)}
            isDark={tunes.darkMode}
            variant="ghost"
            tint={featuredLiked ? accent : undefined}
            icon={
              <HugeiconsIcon
                icon={FavouriteIcon}
                size={18}
                color={
                  featuredLiked
                    ? accent
                    : tunes.darkMode
                      ? colors.dark.muted
                      : colors.light.muted
                }
                fill={featuredLiked ? accent : "transparent"}
              />
            }
          >
            {featuredLiked ? "Liked" : "Like"}
          </Button>
        </View>
      </View>

      {/* Recently played — a horizontal rail fed by the play history. */}
      <View>
        <SectionTitle>Recently played</SectionTitle>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.rail}
        >
          {recent.map((track) => (
            <Pressable
              key={track.id}
              onPress={() => tunes.playTrack(track.id, tunes.recentTrackIds)}
              accessibilityRole="button"
              accessibilityLabel={`Play ${track.title}`}
              style={styles.railItem}
            >
              <Artwork title={track.title} colors={track.colors} size={112} image={track.image} />
              <Serif variant="caption" numberOfLines={1} style={styles.railTitle}>
                {track.title}
              </Serif>
              <T variant="caption" muted numberOfLines={1}>
                {artistOf(track).name}
              </T>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      {/* Artists — the five real artists, circular portraits. */}
      <View>
        <SectionTitle>Artists</SectionTitle>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.rail}
        >
          {ARTISTS.map((artist) => (
            <Pressable
              key={artist.id}
              onPress={() => router.push(`/templates/tunes/artist/${artist.id}`)}
              accessibilityRole="button"
              accessibilityLabel={`Open artist ${artist.name}`}
              style={styles.artistItem}
            >
              {artist.image ? (
                <Image
                  source={artist.image}
                  resizeMode="cover"
                  style={styles.artistPhoto}
                />
              ) : (
                <Artwork title={artist.name} colors={artist.colors} size={72} radius={36} />
              )}
              <Serif variant="caption" numberOfLines={1} style={styles.railTitle}>
                {artist.name}
              </Serif>
              <T variant="caption" muted numberOfLines={1}>
                {artist.listeners} listeners
              </T>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      {/* Made for you — the fixture playlists as open tiles, no cards. */}
      <View>
        <SectionTitle>Made for you</SectionTitle>
        <View style={styles.playlistGrid}>
          {tunes.playlists.slice(0, 4).map((playlist) => (
            <Pressable
              key={playlist.id}
              onPress={() => router.push(`/templates/tunes/playlist/${playlist.id}`)}
              accessibilityRole="button"
              accessibilityLabel={`Open playlist ${playlist.name}`}
              style={styles.playlistTile}
            >
              <Artwork
                title={playlist.name}
                colors={playlist.colors}
                size={164}
                radius={16}
                image={playlist.image}
              />
              <Serif variant="body" numberOfLines={1} style={styles.cardTitle}>
                {playlist.name}
              </Serif>
              <T variant="caption" muted numberOfLines={2}>
                {playlist.description}
              </T>
              <Figure variant="caption" muted>
                {playlist.trackIds.length} tracks
              </Figure>
            </Pressable>
          ))}
        </View>
      </View>

      {/* New releases — tapping a row starts it with this list as queue. */}
      <View>
        <SectionTitle>New releases</SectionTitle>
        <Ruled>
          {newReleases.map((track) => (
            <TrackRow
              key={track.id}
              track={track}
              contextIds={newReleaseIds}
              showPlays
            />
          ))}
        </Ruled>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  rail: {
    gap: 12,
    paddingHorizontal: 2,
  },
  railItem: {
    width: 112,
    gap: 4,
  },
  artistItem: {
    width: 72,
    gap: 4,
    alignItems: "center",
  },
  artistPhoto: {
    width: 72,
    height: 72,
    borderRadius: 36,
  },
  railTitle: {
    marginTop: 8,
  },
  heroArt: {
    width: "100%",
    aspectRatio: 1,
    borderRadius: 20,
  },
  heroTitle: {
    marginTop: 16,
  },
  heroMeta: {
    marginTop: 4,
  },
  heroActions: {
    flexDirection: "row",
    gap: 8,
    marginTop: 16,
  },
  playlistGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  playlistTile: {
    width: "48%",
    flexGrow: 1,
    gap: 4,
  },
  cardTitle: {
    marginTop: 8,
  },
});
