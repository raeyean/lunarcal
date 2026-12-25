import React, { memo, useCallback, useLayoutEffect, useRef, useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type ScrollViewInstance,
} from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { Fonts } from '../constants/typography';
import { useMotion } from '../hooks/useMotion';

export const WHEEL_ROW = 40;
/** Rows above and below the chosen one. */
const SIDE_ROWS = 2;
export const WHEEL_HEIGHT = WHEEL_ROW * (SIDE_ROWS * 2 + 1);
/** Rows drawn either side of the chosen one, so 200 years cost no more than 12 months. */
const DRAWN_ROWS = 24;
/** A wheel that hasn't scrolled for this long (ms) has stopped. */
const SETTLED_AFTER = 150;
const IS_WEB = Platform.OS === 'web';

interface WheelProps {
  count: number;
  index: number;
  label: (index: number) => string;
  /** Called for every row that passes the middle, so the parent always knows what the wheel shows. */
  onChange: (index: number) => void;
  /** What the wheel picks, for screen readers. */
  accessibilityLabel: string;
  /** Width relative to the other wheels. */
  flex?: number;
}

/** One column of a date picker: scroll it, or tap a row, to bring that row to the middle. */
export function Wheel({ count, index, label, onChange, accessibilityLabel, flex = 1 }: WheelProps) {
  const { reduced } = useMotion();
  const scrollRef = useRef<ScrollViewInstance>(null);
  const [initialOffset] = useState(() => ({ x: 0, y: index * WHEEL_ROW }));
  /** The latest row, from this wheel or from the parent. */
  const latest = useRef(index);
  const offset = useRef(IS_WEB ? 0 : initialOffset.y); // web ignores contentOffset
  // Native can also scroll by itself, when the list gets shorter. Only the user's scrolling counts.
  const byUser = useRef(false);
  const lastScroll = useRef(0);

  const showLatest = useCallback(() => {
    byUser.current = false;
    offset.current = latest.current * WHEEL_ROW;
    scrollRef.current?.scrollTo({ y: offset.current, animated: false });
  }, []);

  // Moves the wheel to a row the parent chose, e.g. when 31 became 30. While the
  // wheel is moving, `index` is only this wheel's own report coming back a
  // little late, and following it would stop the scroll, so wait until it stops.
  useLayoutEffect(() => {
    latest.current = index;
    let timer: NodeJS.Timeout | undefined;
    function follow() {
      if (Math.round(offset.current / WHEEL_ROW) === latest.current) return;
      const wait = lastScroll.current + SETTLED_AFTER - Date.now();
      if (wait > 0) timer = setTimeout(follow, wait);
      else showLatest();
    }
    follow();
    return () => clearTimeout(timer);
  }, [index, count, showLatest]);

  const handleScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    offset.current = e.nativeEvent.contentOffset.y;
    if (!IS_WEB && !byUser.current) return;
    lastScroll.current = Date.now();
    const next = Math.min(Math.max(Math.round(offset.current / WHEEL_ROW), 0), count - 1);
    if (next === latest.current) return;
    latest.current = next;
    onChange(next);
  };

  const handlePress = useCallback((row: number) => {
    byUser.current = true;
    scrollRef.current?.scrollTo({ y: row * WHEEL_ROW, animated: !reduced });
  }, [reduced]);

  const step = (by: number) => {
    const next = index + by;
    if (next >= 0 && next < count) onChange(next);
  };

  // Browsers need every row in place to snap to it.
  const first = IS_WEB ? 0 : Math.max(0, index - DRAWN_ROWS);
  const last = IS_WEB ? count - 1 : Math.min(count - 1, index + DRAWN_ROWS);
  const rows = [];
  for (let i = first; i <= last; i++) {
    rows.push(
      <WheelRow key={i} row={i} text={label(i)} distance={Math.min(Math.abs(i - index), SIDE_ROWS)} onPress={handlePress} />,
    );
  }

  // Cast because React Native's own key event has no `key`.
  const keyboard = IS_WEB && ({
    onKeyDown: (e: React.KeyboardEvent) => {
      if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
      e.preventDefault();
      step(e.key === 'ArrowUp' ? -1 : 1);
    },
  } as object);

  return (
    <View
      style={{ flex, height: WHEEL_HEIGHT }}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={accessibilityLabel}
      aria-valuetext={label(index)}
      aria-valuemin={0}
      aria-valuemax={count - 1}
      aria-valuenow={index}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(e) => step(e.nativeEvent.actionName === 'increment' ? 1 : -1)}
      {...keyboard}
    >
      <ScrollView
        ref={scrollRef}
        style={IS_WEB && webStyles.scroll}
        contentContainerStyle={{ height: (count + SIDE_ROWS * 2) * WHEEL_ROW }}
        contentOffset={initialOffset}
        snapToInterval={WHEEL_ROW}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        scrollsToTop={false}
        nestedScrollEnabled
        overScrollMode="never"
        tabIndex={-1}
        onScrollBeginDrag={() => { byUser.current = true; }}
        onScroll={handleScroll}
        // Android can't scroll to a row that isn't laid out yet.
        onContentSizeChange={() => { if (!byUser.current) showLatest(); }}
      >
        {rows}
      </ScrollView>
    </View>
  );
}

interface WheelRowProps {
  row: number;
  text: string;
  distance: number;
  onPress: (row: number) => void;
}

const WheelRow = memo(function WheelRow({ row, text, distance, onPress }: WheelRowProps) {
  const { colors } = useTheme();
  const chosen = distance === 0;
  return (
    <Pressable
      onPress={() => onPress(row)}
      tabIndex={-1}
      style={[styles.row, IS_WEB && webStyles.row, { top: (row + SIDE_ROWS) * WHEEL_ROW }]}
    >
      <Text
        numberOfLines={1}
        maxFontSizeMultiplier={1.15}
        style={[
          chosen ? styles.chosen : styles.other,
          { color: chosen ? colors.foreground : colors.muted, opacity: distance === SIDE_ROWS ? 0.5 : 1 },
        ]}
      >
        {text}
      </Text>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  row: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: WHEEL_ROW,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chosen: {
    fontFamily: Fonts.black,
    fontSize: 20,
    lineHeight: 30,
  },
  other: {
    fontFamily: Fonts.regular,
    fontSize: 17,
    lineHeight: 26,
  },
});

/** react-native-web has no `snapToInterval`; CSS does the same. */
const webStyles = {
  scroll: { scrollSnapType: 'y mandatory' } as object,
  row: { scrollSnapAlign: 'center' } as object,
};
