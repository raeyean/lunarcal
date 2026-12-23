import React from 'react';
import {
  View,
  Text,
  ScrollView,
  FlatList,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { Typography } from '../constants/typography';
import { AlmanacBand } from '../components/AlmanacBand';
import { ActivityPicker } from '../components/ActivityPicker';
import { ZodiacPicker } from '../components/ZodiacPicker';
import { AuspiciousResultCard } from '../components/AuspiciousResultCard';
import { Button } from '../components/Button';
import { PressableScale } from '../components/PressableScale';
import { RiseIn } from '../components/RiseIn';
import { RuledRow, RuledTable } from '../components/Ruled';
import type { AuspiciousSearch } from '../hooks/useAuspiciousSearch';
import { Spacing } from '../constants/spacing';

const RANGE_OPTIONS = [30, 60, 90, 180];
const ItemSeparator = () => <View style={styles.separator} />;

interface AuspiciousFinderScreenProps {
  search: AuspiciousSearch;
  onSelectDate: (year: number, month: number, day: number) => void;
}

export function AuspiciousFinderScreen({ search, onSelectDate }: AuspiciousFinderScreenProps) {
  const { colors } = useTheme();
  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <AlmanacBand title="擇吉日" />
      <RiseIn style={styles.screen}>
        {search.searched ? <Results search={search} onSelectDate={onSelectDate} /> : <Form search={search} />}
      </RiseIn>
    </View>
  );
}

function Form({ search }: { search: AuspiciousSearch }) {
  const { colors } = useTheme();
  const { activity, zodiac, range } = search;
  const label = [Typography.sectionTitle, styles.sectionLabel, { color: colors.muted }];

  return (
    <>
      <ScrollView style={styles.screen} contentContainerStyle={styles.form}>
        <Text style={label}>選擇活動</Text>
        <ActivityPicker selected={activity} onSelect={search.setActivity} />

        <Text style={[label, styles.nextSection]}>你的生肖</Text>
        <ZodiacPicker selected={zodiac} onSelect={search.setZodiac} />

        <Text style={[label, styles.nextSection]}>搜索範圍</Text>
        <RuledTable>
          <RuledRow first>
            {RANGE_OPTIONS.map((option, i) => {
              const selected = range === option;
              return (
                <View
                  key={option}
                  style={[
                    styles.rangeCell,
                    i > 0 && { borderLeftWidth: 1, borderLeftColor: colors.rule },
                    selected && { backgroundColor: colors.stamp },
                  ]}
                >
                  <PressableScale
                    style={styles.rangeButton}
                    onPress={() => search.setRange(option)}
                    accessibilityRole="button"
                    accessibilityLabel={`${option}天範圍`}
                    accessibilityState={{ selected }}
                  >
                    <Text style={[Typography.dateSummary, { color: selected ? colors.onStamp : colors.foreground }]}>
                      {option} 天
                    </Text>
                  </PressableScale>
                </View>
              );
            })}
          </RuledRow>
        </RuledTable>
      </ScrollView>

      <View style={[styles.footerBar, { borderTopColor: colors.line }]}>
        <Button label="搜索吉日" onPress={search.search} disabled={!activity} />
      </View>
    </>
  );
}

function Results({ search, onSelectDate }: AuspiciousFinderScreenProps) {
  const { colors } = useTheme();
  const { activity, zodiac, range, results, hasMore, loading, error } = search;
  const summary = [activity, zodiac && `屬${zodiac}`, `${range} 天`].filter(Boolean).join('　');

  let body;
  if (error && !loading) {
    body = (
      <View style={styles.empty}>
        <Text style={[Typography.cardTitle, { color: colors.foreground }]}>搜索失敗</Text>
        <Text style={[Typography.body, styles.emptyText, { color: colors.muted }]}>{error}</Text>
        <Button label="重試" onPress={search.search} style={styles.retry} />
      </View>
    );
  } else if (results.length === 0 && !loading) {
    body = (
      <View style={styles.empty}>
        <Text style={[Typography.cardTitle, { color: colors.foreground }]}>找不到吉日</Text>
        <Text style={[Typography.body, styles.emptyText, { color: colors.muted }]}>
          在未來 {range} 天內沒有適合「{activity}」的吉日，試試延長搜索範圍
        </Text>
      </View>
    );
  } else {
    body = (
      <FlatList
        data={results}
        keyExtractor={item => `${item.date.year}-${item.date.month}-${item.date.day}`}
        renderItem={({ item }) => (
          <AuspiciousResultCard
            result={item}
            matchedActivity={activity!}
            onPress={() => onSelectDate(item.date.year, item.date.month, item.date.day)}
          />
        )}
        contentContainerStyle={styles.list}
        ItemSeparatorComponent={ItemSeparator}
        onEndReached={search.loadMore}
        onEndReachedThreshold={0.3}
        ListHeaderComponent={
          <Text style={[Typography.subtitle, styles.count, { color: colors.muted }]}>
            找到 {results.length} 個吉日{hasMore ? '...' : ''}
          </Text>
        }
        ListFooterComponent={
          loading ? (
            <View style={styles.listFooter}>
              <ActivityIndicator color={colors.primary} />
              <Text style={[Typography.subtitle, { color: colors.muted }]}>載入更多...</Text>
            </View>
          ) : !hasMore ? (
            <View style={styles.listFooter}>
              <Text style={[Typography.subtitle, { color: colors.muted }]}>搜索範圍內沒有更多吉日</Text>
            </View>
          ) : undefined
        }
      />
    );
  }

  return (
    <>
      <View style={styles.summary}>
        <Text style={[Typography.dateSummary, styles.summaryText, { color: colors.primary }]}>{summary}</Text>
        <PressableScale
          onPress={search.edit}
          style={styles.edit}
          accessibilityRole="button"
          accessibilityLabel="修改搜尋條件"
        >
          <Text style={[Typography.bodyMedium, { color: colors.muted }]}>修改</Text>
        </PressableScale>
      </View>
      {body}
    </>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  form: {
    padding: 18,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.xl,
  },
  sectionLabel: {
    marginBottom: Spacing.sm,
  },
  nextSection: {
    marginTop: Spacing.xl,
  },
  rangeCell: {
    flex: 1,
  },
  rangeButton: {
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footerBar: {
    paddingHorizontal: 18,
    paddingVertical: Spacing.md,
    borderTopWidth: 1,
  },
  summary: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 18,
    paddingRight: Spacing.sm,
  },
  summaryText: {
    flex: 1,
  },
  edit: {
    minHeight: 44,
    minWidth: 56,
    alignItems: 'center',
    justifyContent: 'center',
  },
  list: {
    paddingHorizontal: 18,
    paddingBottom: Spacing.xl,
  },
  separator: {
    height: 10,
  },
  count: {
    marginBottom: Spacing.sm,
  },
  listFooter: {
    alignItems: 'center',
    paddingVertical: Spacing.lg,
    gap: Spacing.sm,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xxxl,
  },
  emptyText: {
    marginTop: Spacing.sm,
    textAlign: 'center',
  },
  retry: {
    marginTop: Spacing.lg,
  },
});
