import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { Fonts, Typography } from '../constants/typography';
import { AuspiciousResult } from '../utils/auspiciousScan';
import { PressableScale } from './PressableScale';
import { Press } from '../constants/motion';
import { BigNumeral } from './BigNumeral';

const WEEKDAY_NAMES = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];

interface AuspiciousResultCardProps {
  result: AuspiciousResult;
  matchedActivity: string;
  onPress: () => void;
}

export function AuspiciousResultCard({ result, matchedActivity, onPress }: AuspiciousResultCardProps) {
  const { colors } = useTheme();
  // tianShenType is 黃道/黑道, never 吉; tianShenLuck is the 吉/凶 verdict (#54).
  const lucky = result.tianShenLuck === '吉';
  const luckColor = lucky ? colors.success : colors.muted;
  const ruleColor = lucky ? colors.rule : colors.ruleSoft;

  // The searched Activity comes first, so it is never cut off.
  const others = result.yi.filter(item => item !== matchedActivity).slice(0, 5);
  const a11yLabel = `${result.date.month}月${result.date.day}日 ${WEEKDAY_NAMES[result.weekDay]}, 農曆 ${result.lunarDate}`;
  const a11yHint = `${result.tianShenType} ${result.tianShen}${lucky ? '' : ' 值日天神為凶'} · 宜 ${[matchedActivity, ...others].join('、')} · 點擊查看當日詳情`;

  return (
    <PressableScale scaleTo={Press.card}
      style={[styles.card, { borderColor: ruleColor, backgroundColor: lucky ? colors.surface : colors.background }]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={a11yLabel}
      accessibilityHint={a11yHint}
    >
      <View style={[styles.date, { borderRightColor: ruleColor }]}>
        <Text style={[Typography.subtitle, { color: colors.muted }]}>{result.date.month}月</Text>
        <BigNumeral value={result.date.day} size={40} color={lucky ? colors.primary : colors.muted} />
        <Text style={[Typography.subtitle, styles.weekday, { color: colors.muted }]}>{WEEKDAY_NAMES[result.weekDay]}</Text>
      </View>
      <View style={styles.body}>
        <Text style={[Typography.dateSummary, { color: colors.foreground }]}>
          {result.lunarDate}　{result.ganzhiDay}日
        </Text>
        <View style={styles.luck}>
          <View style={[styles.tag, { borderColor: luckColor }, lucky && { backgroundColor: luckColor }]}>
            <Text style={[Typography.subtitle, styles.tagText, { color: lucky ? colors.onPrimary : luckColor }]}>
              {result.tianShenType}
            </Text>
          </View>
          <Text style={[Typography.subtitle, { color: luckColor }]}>
            {result.tianShen}{lucky ? '' : '　值日天神為凶'}
          </Text>
        </View>
        <Text style={[Typography.body, styles.yi, { color: colors.subtleText }]} numberOfLines={2}>
          <Text style={{ color: colors.primary, fontFamily: Fonts.black }}>宜　{matchedActivity}</Text>
          {others.map(item => `　${item}`).join('')}
        </Text>
      </View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    borderWidth: 1,
  },
  date: {
    width: 78,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRightWidth: 1,
  },
  weekday: {
    marginTop: 4,
  },
  body: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  luck: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 6,
    marginTop: 3,
  },
  tag: {
    borderWidth: 1,
    paddingHorizontal: 5,
  },
  tagText: {
    fontFamily: Fonts.bold,
  },
  yi: {
    marginTop: 4,
  },
});
