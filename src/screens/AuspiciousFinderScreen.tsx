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
import { SegmentedControl } from '../components/SegmentedControl';
import type { AuspiciousSearch, ResultFilter } from '../hooks/useAuspiciousSearch';
import { Spacing } from '../constants/spacing';

const RANGE_OPTIONS = [30, 60, 90, 180].map(days => ({
  value: days,
  label: `${days} 天`,
  accessibilityLabel: `${days}天範圍`,
}));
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
        <SegmentedControl
          accessibilityLabel="搜索範圍"
          options={RANGE_OPTIONS}
          selected={range}
          onSelect={search.setRange}
        />
      </ScrollView>

      <View style={[styles.footerBar, { borderTopColor: colors.line }]}>
        <Button label="搜索吉日" onPress={search.search} disabled={!activity} />
      </View>
    </>
  );
}

function Results({ search, onSelectDate }: AuspiciousFinderScreenProps) {
  const { colors } = useTheme();
  const { activity, zodiac, range, results, filter, loading, error } = search;
  const huangdao = results.filter(result => result.tianShenLuck === '吉');
  const shown = filter === 'huangdao' ? huangdao : results;
  const summary = [activity, zodiac && `屬${zodiac}`, `${range} 天`].filter(Boolean).join('　');

  let body;
  if (loading) {
    body = (
      <View style={styles.empty}>
        <ActivityIndicator color={colors.primary} accessibilityLabel="搜索中" />
      </View>
    );
  } else if (error) {
    body = (
      <View style={styles.empty}>
        <Text style={[Typography.cardTitle, { color: colors.foreground }]}>搜索失敗</Text>
        <Text style={[Typography.body, styles.emptyText, { color: colors.muted }]}>{error}</Text>
        <Button label="重試" onPress={search.search} style={styles.retry} />
      </View>
    );
  } else if (results.length === 0) {
    body = (
      <View style={styles.empty}>
        <Text style={[Typography.cardTitle, { color: colors.foreground }]}>找不到吉日</Text>
        <Text style={[Typography.body, styles.emptyText, { color: colors.muted }]}>
          在未來 {range} 天內沒有適合「{activity}」的吉日，試試延長搜索範圍
        </Text>
      </View>
    );
  } else {
    const filters: { value: ResultFilter; label: string; accessibilityLabel: string }[] = [
      { value: 'huangdao', label: `黃道吉日 ${huangdao.length}`, accessibilityLabel: `黃道吉日，${huangdao.length} 天` },
      { value: 'all', label: `全部 ${results.length}`, accessibilityLabel: `全部，${results.length} 天` },
    ];
    body = (
      <>
        <SegmentedControl
          accessibilityLabel="篩選結果"
          options={filters}
          selected={filter}
          onSelect={search.setFilter}
          style={styles.filter}
        />
        {shown.length === 0 ? (
          <View style={styles.empty}>
            <Text style={[Typography.cardTitle, { color: colors.foreground }]}>沒有黃道吉日</Text>
            <Text style={[Typography.body, styles.emptyText, { color: colors.muted }]}>
              未來 {range} 天內宜{activity}的日子都是黑道日
            </Text>
            <Button label="顯示全部" variant="outline" onPress={() => search.setFilter('all')} style={styles.retry} />
          </View>
        ) : (
          <FlatList
            // A new list for each filter, so it starts at the top.
            key={filter}
            data={shown}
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
            ListHeaderComponent={
              shown.length > huangdao.length ? (
                <Text style={[Typography.subtitle, styles.note, { color: colors.muted }]}>
                  黑道日也宜{activity}，但值日天神為凶
                </Text>
              ) : undefined
            }
            ListFooterComponent={
              <Text style={[Typography.subtitle, styles.listFooter, { color: colors.muted }]}>搜索範圍內沒有更多日子</Text>
            }
          />
        )}
      </>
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
  filter: {
    marginHorizontal: 18,
    marginBottom: Spacing.md,
  },
  list: {
    paddingHorizontal: 18,
    paddingBottom: Spacing.xl,
  },
  separator: {
    height: 10,
  },
  note: {
    marginBottom: Spacing.sm,
  },
  listFooter: {
    textAlign: 'center',
    paddingVertical: Spacing.lg,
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
