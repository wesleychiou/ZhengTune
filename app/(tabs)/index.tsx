import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  Dimensions,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { Colors } from '@/constants/colors';
import { useTunerStore } from '@/store/useTunerStore';
import { AudioEngine, TunerUpdate } from '@/services/audioEngine';
import { NeedleMeter } from '@/components/NeedleMeter';
import { StringSelector } from '@/components/StringSelector';
import { InkRipple } from '@/components/InkRipple';

const IN_TUNE_THRESHOLD = 5; // ±5 cents 算準確

function getCentsColor(cents: number | null): string {
  if (cents === null) return Colors.textSecondary;
  const abs = Math.abs(cents);
  if (abs <= IN_TUNE_THRESHOLD) return Colors.jade;
  if (cents < 0) return Colors.amber;
  return Colors.cinnabar;
}

function getCentsLabel(cents: number | null): string {
  if (cents === null) return '—';
  const abs = Math.abs(cents);
  if (abs <= IN_TUNE_THRESHOLD) return '準確';
  if (cents < 0) return `偏低 ${Math.abs(cents).toFixed(1)}¢`;
  return `偏高 ${cents.toFixed(1)}¢`;
}

export default function TunerScreen() {
  const {
    currentTuning,
    selectedString,
    setSelectedString,
    mode,
    setMode,
    harmonicMode,
    setHarmonicMode,
    a4Frequency,
    hapticEnabled,
    darkMode,
    getTargetFrequencies,
    getNoteNames,
  } = useTunerStore();

  const [isListening, setIsListening] = useState(false);
  const [update, setUpdate] = useState<TunerUpdate | null>(null);
  const [inTuneRipple, setInTuneRipple] = useState(false);
  const engineRef = useRef<AudioEngine | null>(null);
  const inTuneCountRef = useRef(0);

  const bg = darkMode ? Colors.backgroundDark : Colors.background;
  const textColor = darkMode ? Colors.textDark : Colors.text;
  const surfaceColor = darkMode ? Colors.surfaceDark : Colors.surface;
  const borderColor = darkMode ? Colors.borderDark : Colors.border;

  const cents = update?.cents ?? null;
  const needleColor = getCentsColor(cents);

  // 決定顯示的弦資訊
  const displayIndex = update?.stringIndex ?? (selectedString >= 0 ? selectedString : 0);
  const displayString = currentTuning.strings[displayIndex];

  useEffect(() => {
    engineRef.current = new AudioEngine((u) => {
      // 手動鎖定模式：只顯示選定弦
      if (selectedString >= 0 && u && u.stringIndex !== selectedString) {
        setUpdate(null);
        return;
      }
      setUpdate(u);

      // 音準對齊回饋
      if (u && Math.abs(u.cents) <= IN_TUNE_THRESHOLD) {
        inTuneCountRef.current++;
        if (inTuneCountRef.current === 3) {
          setInTuneRipple(true);
          setTimeout(() => setInTuneRipple(false), 1200);
          if (hapticEnabled) {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          }
        }
      } else {
        inTuneCountRef.current = 0;
      }
    });

    return () => {
      engineRef.current?.stop();
    };
  }, []);

  useEffect(() => {
    if (engineRef.current) {
      engineRef.current.setTargets(getTargetFrequencies(), getNoteNames());
    }
  }, [currentTuning, a4Frequency]);

  const toggleListening = useCallback(async () => {
    if (!engineRef.current) return;
    if (isListening) {
      await engineRef.current.stop();
      setIsListening(false);
      setUpdate(null);
    } else {
      await engineRef.current.start();
      setIsListening(true);
    }
  }, [isListening]);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: bg }]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.title, { color: textColor }]}>正音琴調</Text>
        <View style={styles.headerRight}>
          <Text style={[styles.tuningBadge, { color: Colors.jade, borderColor: Colors.jade }]}>
            {currentTuning.nameZh}
          </Text>
          <Text style={[styles.a4Badge, { color: Colors.textSecondary }]}>
            A4={a4Frequency}
          </Text>
        </View>
      </View>

      {/* 模式切換 */}
      <View style={[styles.modePicker, { backgroundColor: surfaceColor, borderColor }]}>
        {(['auto', 'manual'] as const).map((m) => (
          <TouchableOpacity
            key={m}
            style={[styles.modeBtn, mode === m && { backgroundColor: Colors.jade }]}
            onPress={() => setMode(m)}
          >
            <Text style={[styles.modeBtnText, { color: mode === m ? '#fff' : Colors.textSecondary }]}>
              {m === 'auto' ? '自動辨識' : '手動鎖定'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* 主儀表板 */}
      <View style={styles.dashboard}>
        {/* 水墨漣漪 */}
        <View style={styles.rippleContainer}>
          <InkRipple trigger={inTuneRipple} size={220} />
        </View>

        {/* 弦號 + 音名 */}
        <Text style={[styles.stringName, { color: needleColor }]}>
          {isListening && update ? displayString?.nameZh : '—'}
        </Text>
        <Text style={[styles.noteName, { color: textColor }]}>
          {isListening && update ? displayString?.noteName ?? '—' : '—'}
        </Text>
        <Text style={[styles.frequency, { color: Colors.textSecondary }]}>
          {isListening && update ? `${update.frequency.toFixed(1)} Hz` : ''}
        </Text>

        {/* 指針 */}
        <NeedleMeter
          cents={isListening ? cents : null}
          color={needleColor}
          isDark={darkMode}
        />

        {/* Cents 標籤 */}
        <Text style={[styles.centsLabel, { color: needleColor }]}>
          {isListening ? getCentsLabel(cents) : '按下開始調音'}
        </Text>
      </View>

      {/* 選弦器 */}
      <StringSelector
        strings={currentTuning.strings}
        selectedIndex={selectedString}
        activeIndex={update?.stringIndex ?? -1}
        onSelect={setSelectedString}
        isDark={darkMode}
      />

      {/* 泛音模式 */}
      <View style={[styles.harmonicRow, { borderTopColor: borderColor }]}>
        <Text style={[styles.harmonicLabel, { color: Colors.textSecondary }]}>泛音模式</Text>
        {([false, 7, 9, 10] as const).map((hui) => (
          <TouchableOpacity
            key={String(hui)}
            style={[
              styles.huiBtn,
              { borderColor },
              harmonicMode === hui && { backgroundColor: Colors.jade, borderColor: Colors.jade },
            ]}
            onPress={() => setHarmonicMode(hui)}
          >
            <Text style={[
              styles.huiBtnText,
              { color: harmonicMode === hui ? '#fff' : Colors.textSecondary },
            ]}>
              {hui === false ? '散音' : `${hui}徽`}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* 開始 / 停止按鈕 */}
      <TouchableOpacity
        style={[styles.startBtn, { backgroundColor: isListening ? Colors.cinnabar : Colors.jade }]}
        onPress={toggleListening}
        activeOpacity={0.85}
      >
        <Text style={styles.startBtnText}>{isListening ? '停止' : '開始調音'}</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 8,
  },
  title: { fontSize: 20, fontWeight: '700', letterSpacing: 1 },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  tuningBadge: {
    fontSize: 13,
    fontWeight: '600',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  a4Badge: { fontSize: 12 },

  modePicker: {
    flexDirection: 'row',
    marginHorizontal: 20,
    borderRadius: 10,
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: 12,
  },
  modeBtn: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
  },
  modeBtnText: { fontSize: 13, fontWeight: '500' },

  dashboard: {
    alignItems: 'center',
    paddingVertical: 8,
    flex: 1,
  },
  rippleContainer: {
    position: 'absolute',
    top: '15%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stringName: { fontSize: 18, fontWeight: '600', letterSpacing: 2, marginBottom: 2 },
  noteName: { fontSize: 52, fontWeight: '300', letterSpacing: 4, lineHeight: 60 },
  frequency: { fontSize: 13, marginBottom: 8 },
  centsLabel: { fontSize: 15, fontWeight: '500', marginTop: 8 },

  harmonicRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  harmonicLabel: { fontSize: 12, marginRight: 4 },
  huiBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
  },
  huiBtnText: { fontSize: 12, fontWeight: '500' },

  startBtn: {
    marginHorizontal: 20,
    marginBottom: 12,
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
  },
  startBtnText: { color: '#fff', fontSize: 17, fontWeight: '700', letterSpacing: 1 },
});
