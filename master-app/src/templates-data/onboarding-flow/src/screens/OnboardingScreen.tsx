import { useCallback, useRef, useState } from 'react';
import {
  FlatList,
  StyleSheet,
  useWindowDimensions,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import { Button, colors, IconButton, Text } from 'glacia-native';
import { HugeiconsIcon } from '@hugeicons/react-native';
import ChevronLeftIcon from '@hugeicons/core-free-icons/ChevronLeftIcon';
import { PageDots } from '../components/PageDots';
import { SLIDES, type Slide } from '../data/slides';
import { useBackdrop } from '../state';
import { Figure } from '../ui';

/**
 * The swipeable onboarding pager. A horizontal FlatList with paging —
 * no carousel library — whose scroll position drives the page dots
 * (glacia-native 0.6.0 has no PageControl, so the dots are rendered
 * from this same state).
 *
 * One progress indicator only: the dots (plus the quiet "N of 4"
 * caption beside them). The old top Progress bar duplicated them and
 * is gone. Each step is visually distinct — the visual is open, never
 * a glass card — while the chrome (header, dots, footer) stays put,
 * so swiping feels like turning pages of one letter, not four apps.
 */
export function OnboardingScreen({ onFinish }: { onFinish: () => void }) {
  const { width } = useWindowDimensions();
  const { darkMode } = useBackdrop();
  const listRef = useRef<FlatList<Slide>>(null);
  const [page, setPage] = useState(0);
  const isLast = page === SLIDES.length - 1;

  const goTo = useCallback(
    (index: number) => {
      listRef.current?.scrollToIndex({ index, animated: true });
      setPage(index);
    },
    [],
  );

  const handleScroll = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      const next = Math.round(event.nativeEvent.contentOffset.x / width);
      if (next >= 0 && next < SLIDES.length) setPage(next);
    },
    [width],
  );

  return (
    <View style={styles.root}>
      {/* Brand + Back + Skip */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          {page > 0 ? (
            <IconButton
              accessibilityLabel="Back to the previous screen"
              onPress={() => goTo(page - 1)}
              isDark={darkMode}
              size="sm"
              icon={
                <HugeiconsIcon
                  icon={ChevronLeftIcon}
                  size={18}
                  color={darkMode ? colors.dark.foreground : colors.light.foreground}
                />
              }
            />
          ) : null}
          <View style={styles.brand}>
            <Text isDark={darkMode} variant="heading">
              Northwind
            </Text>
          </View>
        </View>
        {isLast ? (
          <View style={styles.skipSpacer} />
        ) : (
          <Button
            isDark={darkMode}
            variant="ghost"
            size="sm"
            accessibilityLabel="Skip the introduction"
            onPress={onFinish}
          >
            Skip
          </Button>
        )}
      </View>

      {/* Pager */}
      <FlatList
        ref={listRef}
        data={SLIDES}
        keyExtractor={(slide) => slide.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        onScrollToIndexFailed={(info) => {
          listRef.current?.scrollToOffset({ offset: info.index * width, animated: true });
        }}
        renderItem={({ item }) => (
          <View style={[styles.page, { width }]}>
            <View style={styles.visual}>{item.visual()}</View>
            <View style={styles.copy}>
              <Text isDark={darkMode} variant="label" muted style={styles.kicker}>
                {item.kicker}
              </Text>
              <Text isDark={darkMode} variant="title" style={styles.headline}>
                {item.headline}
              </Text>
              <Text isDark={darkMode} variant="body" muted style={styles.body}>
                {item.body}
              </Text>
            </View>
          </View>
        )}
        style={styles.pager}
      />

      {/* Dots + position + Next */}
      <View style={styles.footer}>
        <View style={styles.footerLeft}>
          <PageDots page={page} count={SLIDES.length} onPress={goTo} />
          <Figure variant="caption" muted>
            {page + 1} of {SLIDES.length}
          </Figure>
        </View>
        <Button
          isDark={darkMode}
          variant="filled"
          size="lg"
          accessibilityLabel={isLast ? 'Get started with Northwind' : 'Next screen'}
          onPress={() => (isLast ? onFinish() : goTo(page + 1))}
          // minWidth: without a definite width the fallback button
          // collapses to a circle and the label spills out both sides.
          style={styles.nextButton}
        >
          {isLast ? 'Get started' : 'Next'}
        </Button>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    // 112, not 12: the host's floating "‹ Templates" pill sits at
    // insets.top + 8 (~67–101pt); the header row must start below it.
    // (Standalone build: this is just extra top space.)
    paddingTop: 112,
    paddingBottom: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    minHeight: 36,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  skipSpacer: {
    width: 52,
  },
  pager: {
    flex: 1,
  },
  page: {
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 8,
  },
  visual: {
    flex: 1,
    justifyContent: 'center',
  },
  copy: {
    // Bottom-anchored: the headline sits in the same place on every
    // step, whatever height the visual above it takes.
    paddingTop: 16,
  },
  kicker: {
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  headline: {
    marginTop: 8,
  },
  body: {
    marginTop: 8,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    marginTop: 8,
  },
  footerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  nextButton: {
    minWidth: 120,
  },
});
