import React, { useState } from 'react';
import { ScrollView, View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { useBirthProfile } from '../context/BirthProfileContext';
import { Typography } from '../constants/typography';
import { AlmanacBand } from '../components/AlmanacBand';
import { BaziChart } from '../components/BaziChart';
import { CompatStrip } from '../components/CompatStrip';
import { ProfileForm } from '../components/ProfileForm';
import { RiseIn } from '../components/RiseIn';
import { SavedDateRow } from '../components/SavedDateRow';
import { SavedDateForm } from '../components/SavedDateForm';
import type { SavedDate } from '@lunarcal/shared';
import { Button } from '../components/Button';
import { IconButton } from '../components/IconButton';
import { PressableScale } from '../components/PressableScale';
import { showActions } from '../components/ActionMenu';

interface Props {
  onNavigateToDate: (year: number, month: number, day: number) => void;
  onOpenSettings: () => void;
}

const ZODIAC_MAP: Record<string, string> = {
  子: '鼠', 丑: '牛', 寅: '虎', 卯: '兔', 辰: '龍', 巳: '蛇',
  午: '馬', 未: '羊', 申: '猴', 酉: '雞', 戌: '狗', 亥: '豬',
};

function todaySolarDate(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function MeScreen({ onNavigateToDate, onOpenSettings }: Props) {
  const { colors } = useTheme();
  const {
    profile, savedDates, isLoading,
    userBazi,
    saveProfile, clearProfile,
    addSavedDate, removeSavedDate, updateSavedDate,
  } = useBirthProfile();

  const [profileFormVisible, setProfileFormVisible] = useState(false);
  const [editingSaved, setEditingSaved] = useState<SavedDate | null>(null);
  const [adding, setAdding] = useState(false);

  const handleClearProfile = () => {
    showActions(
      '清除個人資料？',
      '此操作無法復原。',
      [
        { text: '取消', style: 'cancel' },
        { text: '清除（保留已存日子）', style: 'destructive', onPress: () => clearProfile(false) },
        { text: '清除（含已存日子）', style: 'destructive', onPress: () => clearProfile(true) },
      ],
    );
  };

  const form = (
    <ProfileForm
      visible={profileFormVisible}
      initial={profile}
      onCancel={() => setProfileFormVisible(false)}
      onSubmit={async (input) => {
        await saveProfile(input);
        setProfileFormVisible(false);
      }}
    />
  );
  const band = (
    <AlmanacBand
      title="我的"
      action={
        <IconButton onPress={onOpenSettings} accessibilityLabel="設定" variant="ghost">
          <Ionicons name="settings-outline" size={20} color={colors.onBand} />
        </IconButton>
      }
    />
  );
  const screen = [styles.screen, { backgroundColor: colors.background }];

  if (isLoading) {
    return (
      <View style={screen}>
        {band}
        <View style={[styles.skeletonBlock, { backgroundColor: colors.surface }]} />
        <View style={[styles.skeletonBlock, { backgroundColor: colors.surface }]} />
      </View>
    );
  }

  if (!profile || !userBazi) {
    // A profile without a chart means the stored birth date can't be read.
    const broken = !!profile;
    return (
      <View style={screen}>
        {band}
        <RiseIn style={styles.empty}>
          <Text style={[Typography.cardTitle, { color: colors.foreground }]}>
            {broken ? '個人資料異常' : '無個人資料'}
          </Text>
          <Text style={[Typography.body, styles.emptyBody, { color: colors.muted }]}>
            {broken ? '請重新輸入' : '輸入生辰可看每日運勢'}
          </Text>
          <Button
            label={broken ? '重新輸入' : '開始設定'}
            onPress={() => setProfileFormVisible(true)}
            style={styles.cta}
          />
        </RiseIn>
        {form}
      </View>
    );
  }

  const sectionLabel = [Typography.sectionTitle, styles.sectionLabel, { color: colors.muted }];

  return (
    <View style={screen}>
      {band}
      <RiseIn style={styles.screen}>
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.hero}>
            <View style={styles.heroText}>
              <Text style={[Typography.body, { color: colors.muted }]}>
                {userBazi.source.solarDate.split('-')[0]}　{userBazi.year.ganZhi}年　屬{ZODIAC_MAP[userBazi.year.zhi] ?? '?'}
              </Text>
              <Text style={[Typography.headingLG, { color: colors.primary }]}>
                日主 {userBazi.dayMaster}{userBazi.dayMasterWuXing}
              </Text>
            </View>
            <IconButton
              onPress={() => setProfileFormVisible(true)}
              accessibilityLabel="編輯個人資料"
              variant="ghost"
            >
              <Ionicons name="pencil-outline" size={18} color={colors.muted} />
            </IconButton>
          </View>

          <Text style={sectionLabel}>八字四柱</Text>
          <BaziChart bazi={userBazi} />

          <Text style={sectionLabel}>今日對你</Text>
          <CompatStrip
            targetSolarDate={todaySolarDate()}
            compact
            onPress={() => {
              const d = new Date();
              onNavigateToDate(d.getFullYear(), d.getMonth() + 1, d.getDate());
            }}
          />

          <View style={styles.savedHeader}>
            <Text style={sectionLabel}>已存日子</Text>
            <PressableScale
              onPress={() => setAdding(true)}
              style={[styles.addBtn, { backgroundColor: colors.stamp }]}
              accessibilityLabel="新增日子"
              accessibilityRole="button"
              hitSlop={6}
            >
              <Ionicons name="add" size={18} color={colors.onStamp} />
              <Text style={[Typography.bodyMedium, { color: colors.onStamp }]}>新增</Text>
            </PressableScale>
          </View>
          {savedDates.length === 0 ? (
            <Text style={[Typography.body, { color: colors.muted }]}>尚未新增日子</Text>
          ) : (
            savedDates.map((d) => (
              <SavedDateRow
                key={d.id}
                item={d}
                onPress={() => {
                  const [y, m, dd] = d.solarDate.split('-').map(Number);
                  onNavigateToDate(y, m, dd);
                }}
                onEdit={() => setEditingSaved(d)}
                onDelete={() => removeSavedDate(d.id)}
              />
            ))
          )}

          <Text style={[Typography.subtitle, styles.disclaimer, { color: colors.muted }]}>
            日柱對比僅作日常參考，{'\n'}非完整命理分析。
          </Text>
          <PressableScale onPress={handleClearProfile} style={styles.clearBtn} accessibilityRole="button">
            <Text style={[Typography.bodyMedium, { color: colors.primary }]}>清除個人資料</Text>
          </PressableScale>
        </ScrollView>
      </RiseIn>

      {form}
      <SavedDateForm
        visible={adding}
        onCancel={() => setAdding(false)}
        onSubmit={async (label, solarDate) => {
          await addSavedDate(label, solarDate);
          setAdding(false);
        }}
      />
      <SavedDateForm
        visible={editingSaved !== null}
        initialLabel={editingSaved?.label}
        initialSolarDate={editingSaved?.solarDate}
        onCancel={() => setEditingSaved(null)}
        onSubmit={async (label, solarDate) => {
          if (editingSaved) {
            await updateSavedDate(editingSaved.id, { label, solarDate });
          }
          setEditingSaved(null);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { paddingHorizontal: 18, paddingBottom: 16 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  emptyBody: { marginTop: 8, textAlign: 'center' },
  cta: { marginTop: 24 },
  hero: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8 },
  heroText: { flex: 1 },
  sectionLabel: { marginTop: 16, marginBottom: 8 },
  savedHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    minHeight: 36,
    marginTop: 8,
  },
  disclaimer: { textAlign: 'center', marginTop: 32 },
  clearBtn: { alignItems: 'center', justifyContent: 'center', marginTop: 8, minHeight: 44 },
  skeletonBlock: { height: 80, marginHorizontal: 18, marginTop: 16 },
});
