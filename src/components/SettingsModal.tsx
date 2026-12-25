import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  useWindowDimensions,
  StyleSheet,
  Platform,
  Alert,
  Linking,
} from 'react-native';
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../context/ThemeContext';
import { Fonts, Typography } from '../constants/typography';
import {
  NotificationSettings,
  getNotificationSettings,
  saveNotificationSettings,
} from '../utils/notificationSettings';
import { scheduleAllLunarNotifications, requestNotificationPermissions, PermissionResult } from '../utils/lunarNotifications';
import { AnimatedSheet } from './AnimatedSheet';
import { IconButton } from './IconButton';
import { Spacing } from '../constants/spacing';
import { PressableScale } from './PressableScale';
import { StylePicker } from './StylePicker';
import { ThemedSwitch } from './ThemedSwitch';
import { Press } from '../constants/motion';

interface SettingsModalProps {
  visible: boolean;
  onClose: () => void;
  onOpenDeityList?: () => void;
}

export function SettingsModal({ visible, onClose, onOpenDeityList }: SettingsModalProps) {
  const { colors, isDark, toggleTheme } = useTheme();
  const insets = useSafeAreaInsets();
  const { height: windowHeight } = useWindowDimensions();
  const [settings, setSettings] = useState<NotificationSettings>({
    enabled: false,
    hour: 20,
    minute: 0,
  });
  const [showTimePicker, setShowTimePicker] = useState(false);
  const openDeityListNext = useRef(false);

  useEffect(() => {
    if (visible) getNotificationSettings().then(setSettings);
  }, [visible]);

  const handleExited = () => {
    if (!openDeityListNext.current) return;
    openDeityListNext.current = false;
    onOpenDeityList?.();
  };

  const handleToggle = useCallback(async (value: boolean) => {
    if (value) {
      const result: PermissionResult = await requestNotificationPermissions();
      if (result === 'blocked') {
        Alert.alert(
          '需要通知權限',
          '請前往系統設定，允許「LunarCal」傳送通知。',
          [
            { text: '取消', style: 'cancel' },
            { text: '前往設定', onPress: () => Linking.openSettings() },
          ],
        );
        return;
      }
      if (result === 'denied') return;
    }
    const updated = { ...settings, enabled: value };
    setSettings(updated);
    await saveNotificationSettings(updated);
    await scheduleAllLunarNotifications();
  }, [settings]);

  const handleTimeChange = useCallback(async (_event: DateTimePickerEvent, date?: Date) => {
    if (Platform.OS === 'android') {
      setShowTimePicker(false);
    }
    if (date) {
      const updated = { ...settings, hour: date.getHours(), minute: date.getMinutes() };
      setSettings(updated);
      await saveNotificationSettings(updated);
      await scheduleAllLunarNotifications();
    }
  }, [settings]);

  const timeDisplay = `${settings.hour.toString().padStart(2, '0')}:${settings.minute.toString().padStart(2, '0')}`;

  const pickerDate = new Date();
  pickerDate.setHours(settings.hour, settings.minute, 0, 0);

  return (
    <AnimatedSheet
      visible={visible}
      onClose={onClose}
      onExited={handleExited}
      maxHeight={windowHeight * 0.85}
      style={[styles.sheet, { paddingBottom: Spacing.md + insets.bottom }]}
      header={
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.foreground }]}>設定</Text>
          <IconButton
            onPress={onClose}
            accessibilityLabel="關閉設定"
            variant="ghost"
          >
            <Text style={[styles.closeButton, { color: colors.primary }]}>完成</Text>
          </IconButton>
        </View>
      }
    >
      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false} alwaysBounceVertical={false}>
        <Text style={[styles.sectionHeader, styles.firstHeader, { color: colors.muted }]}>外觀</Text>

        <Text style={[styles.rowTitle, styles.styleTitle, { color: colors.foreground }]}>風格</Text>
        <StylePicker />

        <View style={[styles.row, { borderBottomColor: colors.divider }]}>
          <Text style={[styles.rowTitle, { color: colors.foreground }]}>深色模式</Text>
          <ThemedSwitch value={isDark} onValueChange={toggleTheme} accessibilityLabel="深色模式" />
        </View>

        {/* Local notifications are native-only; hide the controls on web. */}
        {Platform.OS !== 'web' && (
          <>
            <Text style={[styles.sectionHeader, { color: colors.muted }]}>通知</Text>

            <View style={[styles.row, { borderBottomColor: colors.divider }]}>
              <View style={styles.rowLabel}>
                <Text style={[styles.rowTitle, { color: colors.foreground }]}>初一十五提醒</Text>
                <Text style={[styles.rowSubtitle, { color: colors.muted }]}>
                  農曆初一、十五前一晚提醒
                </Text>
              </View>
              <ThemedSwitch
                value={settings.enabled}
                onValueChange={handleToggle}
                accessibilityLabel="初一十五提醒"
              />
            </View>

            {settings.enabled && (
              <View style={[styles.row, { borderBottomColor: colors.divider }]}>
                <Text style={[styles.rowTitle, { color: colors.foreground }]}>提醒時間</Text>
                {Platform.OS === 'ios' ? (
                  <DateTimePicker
                    value={pickerDate}
                    mode="time"
                    display="compact"
                    onChange={handleTimeChange}
                    themeVariant={isDark ? 'dark' : 'light'}
                  />
                ) : (
                  <>
                    <IconButton
                      onPress={() => setShowTimePicker(true)}
                      accessibilityLabel={`提醒時間 ${timeDisplay}`}
                      variant="ghost"
                    >
                      <Text style={[styles.timeText, { color: colors.primary }]}>{timeDisplay}</Text>
                    </IconButton>
                    {showTimePicker && (
                      <DateTimePicker
                        value={pickerDate}
                        mode="time"
                        display="default"
                        onChange={handleTimeChange}
                      />
                    )}
                  </>
                )}
              </View>
            )}
          </>
        )}

        {onOpenDeityList && (
          <>
            <Text style={[styles.sectionHeader, { color: colors.muted }]}>資料</Text>
            <PressableScale scaleTo={Press.card}
              style={[styles.row, { borderBottomColor: colors.divider }]}
              onPress={() => {
                openDeityListNext.current = true;
                onClose();
              }}
              accessibilityRole="button"
              accessibilityLabel="查看神誕日曆"
            >
              <View style={styles.rowLabel}>
                <Text style={[styles.rowTitle, { color: colors.foreground }]}>神誕日曆</Text>
                <Text style={[styles.rowSubtitle, { color: colors.muted }]}>
                  瀏覽所有神誕、佛誕、菩薩誕、道誕
                </Text>
              </View>
              <Text style={[styles.timeText, { color: colors.primary }]}>›</Text>
            </PressableScale>
          </>
        )}
      </ScrollView>
    </AnimatedSheet>
  );
}

const styles = StyleSheet.create({
  sheet: {
    paddingHorizontal: Spacing.xl,
  },
  scroll: {
    flexGrow: 0,
  },
  firstHeader: {
    marginTop: 0,
  },
  styleTitle: {
    marginBottom: Spacing.sm,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  title: {
    fontFamily: Fonts.bold,
    fontSize: 20,
  },
  closeButton: {
    fontFamily: Fonts.bold,
    fontSize: 16,
  },
  sectionHeader: {
    ...Typography.sectionTitle,
    marginTop: Spacing.lg,
    marginBottom: Spacing.sm,
    textTransform: 'uppercase',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.lg,
    borderBottomWidth: 1,
  },
  rowLabel: {
    flex: 1,
    marginRight: Spacing.lg,
  },
  rowTitle: {
    fontFamily: Fonts.bold,
    fontSize: 16,
  },
  rowSubtitle: {
    fontFamily: Fonts.regular,
    fontSize: 13,
    marginTop: 2,
  },
  timeText: {
    fontFamily: Fonts.bold,
    fontSize: 16,
  },
});
