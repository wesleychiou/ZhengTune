import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Switch,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Constants from 'expo-constants';
import { Colors } from '@/constants/colors';
import { useTunerStore } from '@/store/useTunerStore';

const APP_VERSION = Constants.expoConfig?.version ?? '1.0.0';

const A4_PRESETS = [432, 436, 440, 442, 445];

function SectionHeader({ title, isDark }: { title: string; isDark: boolean }) {
  return (
    <Text style={[styles.sectionHeader, { color: Colors.textSecondary }]}>{title}</Text>
  );
}

function Row({
  label,
  children,
  isDark,
  borderColor,
}: {
  label: string;
  children: React.ReactNode;
  isDark: boolean;
  borderColor: string;
}) {
  const textColor = isDark ? Colors.textDark : Colors.text;
  return (
    <View style={[styles.row, { borderBottomColor: borderColor }]}>
      <Text style={[styles.rowLabel, { color: textColor }]}>{label}</Text>
      {children}
    </View>
  );
}

export default function SettingsScreen() {
  const {
    a4Frequency,
    setA4Frequency,
    hapticEnabled,
    setHapticEnabled,
    darkMode,
    setDarkMode,
  } = useTunerStore();

  const bg = darkMode ? Colors.backgroundDark : Colors.background;
  const textColor = darkMode ? Colors.textDark : Colors.text;
  const surfaceColor = darkMode ? Colors.surfaceDark : Colors.surface;
  const borderColor = darkMode ? Colors.borderDark : Colors.border;

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: bg }]}>
      <Text style={[styles.pageTitle, { color: textColor }]}>設定</Text>
      <ScrollView>
        {/* A4 基準頻率 */}
        <SectionHeader title="A4 基準頻率" isDark={darkMode} />
        <View style={[styles.section, { backgroundColor: surfaceColor, borderColor }]}>
          <View style={styles.a4Row}>
            {A4_PRESETS.map((freq) => (
              <TouchableOpacity
                key={freq}
                style={[
                  styles.a4Btn,
                  { borderColor },
                  a4Frequency === freq && { backgroundColor: Colors.jade, borderColor: Colors.jade },
                ]}
                onPress={() => setA4Frequency(freq)}
              >
                <Text style={[
                  styles.a4BtnText,
                  { color: a4Frequency === freq ? '#fff' : textColor },
                ]}>
                  {freq}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          <Text style={[styles.a4Hint, { color: Colors.textSecondary }]}>
            440Hz 現代標準　442Hz 樂團　432Hz 古典低頻
          </Text>
        </View>

        {/* 介面 */}
        <SectionHeader title="介面" isDark={darkMode} />
        <View style={[styles.section, { backgroundColor: surfaceColor, borderColor }]}>
          <Row label="深色模式" isDark={darkMode} borderColor={borderColor}>
            <Switch
              value={darkMode}
              onValueChange={setDarkMode}
              trackColor={{ false: borderColor, true: Colors.jade }}
              thumbColor="#fff"
            />
          </Row>
          <Row label="震動回饋" isDark={darkMode} borderColor="transparent">
            <Switch
              value={hapticEnabled}
              onValueChange={setHapticEnabled}
              trackColor={{ false: borderColor, true: Colors.jade }}
              thumbColor="#fff"
            />
          </Row>
        </View>

        {/* 關於 */}
        <SectionHeader title="關於" isDark={darkMode} />
        <View style={[styles.section, { backgroundColor: surfaceColor, borderColor }]}>
          <Row label="版本" isDark={darkMode} borderColor={borderColor}>
            <Text style={[styles.rowValue, { color: Colors.textSecondary }]}>{APP_VERSION}</Text>
          </Row>
          <Row label="作者" isDark={darkMode} borderColor="transparent">
            <Text style={[styles.rowValue, { color: Colors.textSecondary }]}>Chiou Wei Chung</Text>
          </Row>
        </View>

        <Text style={[styles.footer, { color: Colors.textSecondary }]}>
          《正音琴調》— 專為古琴人設計的高精度調音工具{'\n'}
          以中正平和之心，調萬古不易之音
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  pageTitle: {
    fontSize: 22,
    fontWeight: '700',
    letterSpacing: 2,
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
  },
  sectionHeader: {
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 6,
  },
  section: {
    marginHorizontal: 16,
    borderRadius: 14,
    borderWidth: 1,
    overflow: 'hidden',
    paddingHorizontal: 14,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  rowLabel: { fontSize: 15 },
  rowValue: { fontSize: 14 },

  a4Row: {
    flexDirection: 'row',
    gap: 8,
    paddingVertical: 12,
    flexWrap: 'wrap',
  },
  a4Btn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
  },
  a4BtnText: { fontSize: 14, fontWeight: '600' },
  a4Hint: { fontSize: 11, paddingBottom: 12, lineHeight: 18 },

  footer: {
    textAlign: 'center',
    fontSize: 12,
    lineHeight: 20,
    paddingVertical: 32,
    paddingHorizontal: 20,
  },
});
