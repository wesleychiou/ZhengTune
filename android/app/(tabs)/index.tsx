import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { Colors } from '@/constants/colors';
import { useTunerStore } from '@/store/useTunerStore';
import { AudioEngine, TunerUpdate } from '@/services/audioEngine';
import { NeedleMeter } from '@/components/NeedleMeter';
import { StringSelector } from '@/components/StringSelector';
import { InkRipple } from '@/components/InkRipple';
import { TuningPicker } from '@/components/TuningPicker';

const IN_TUNE_THRESHOLD = 5;

function getCentsColor(cents: number | null): string {
  if (cents === null) return Colors.textSecondary;
  if (Math.abs(cents) <= IN_TUNE_THRESHOLD) return Colors.jade;
  return cents < 0 ? Colors.amber : Colors.cinnabar;
}

function getCentsLabel(cents: number | null): string {
  if (cents === null) return '—';
  if (Math.abs(cents) <= IN_TUNE_THRESHOLD) return '準確';
  return cents < 0 ? `偏低 ${Math.abs(cents).toFixed(1)}¢` : `偏高 ${cents.toFixed(1)}¢`;
}

export default function TunerScreen() {
  const {
    currentTuning, setTuning,
    selectedString, setSelectedString,
    mode, setMode,
    harmonicMode, setHarmonicMode,
    a4Frequency, setA4Frequency,
    hapticEnabled, darkMode,
    getTargetFrequencies, getNoteNames,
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
  const displayIndex = update?.stringIndex ?? Math.max(0, selectedString);
  const displayString = currentTuning.strings[displayIndex];

  useEffect(() => {
    engineRef.current = new AudioEngine((u) => {
      if (selectedString >= 0 && u && u.stringIndex !== selectedString) {
        setUpdate(null);
        return;
      }
      setUpdate(u);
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
    return () => { engineRef.current?.stop(); };
  }, []);

  useEffect(() => {
    engineRef.current?.setTargets(getTargetFrequencies(), getNoteNames());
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

  const adjustA4 = (delta: number) => {
    setA4Frequency(Math.max(415, Math.min(466, a4Frequency + delta)));
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: bg }]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.title, { color: textColor }]}>正音琴調</Text>
        <TuningPicker
          currentTuning={currentTuning}
          onSelect={setTuning}
          isDark={darkMode}
        />
      </View>

      {/* A4 基準頻率調整 */}
      <View style={[styles.a4Row, { backgroundColor: surfaceColor, borderColor }]}>
        <Text style={[styles.a4Label, { color: Colors.textSecondary }]}>基準音 A4</Text>
        <TouchableOpacity style={styles.a4Btn} onPress={() => adjustA4(-1)}>
          <Text style={[styles.a4BtnText, { color: textColor }]}>－</Text>
        </TouchableOpacity>
        <Text style={[styles.a4Value, { color: Colors.jade }]}>{a4Frequency} Hz</Text>
        <TouchableOpacity style={styles.a4Btn} onPress={() => adjustA4(+1)}>
          <Text style={[styles.a4BtnText, { color: textColor }]}>＋</Text>
        </TouchableOpacity>
        {/* 快速預設 */}
        {[432, 440, 442].map((f) => (
          <TouchableOpacity
            key={f}
            style={[styles.a4Preset, a4Frequency === f && { backgroundColor: Colors.jade }]}
            onPress={() => setA4Frequency(f)}
          >
            <Text style={[styles.a4PresetText, { color: a4Frequency === f ? '#fff' : Colors.textSecondary }]}>
              {f}
            </Text>
          </TouchableOpacity>
        ))}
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
        <View style={styles.rippleContainer}>
          <InkRipple trigger={inTuneRipple} size={220} />
        </View>
        <Text style={[styles.stringName, { color: needleColor }]}>
          {isListening && update ? displayString?.nameZh : '—'}
        </Text>
        <Text style={[styles.noteName, { color: textColor }]}>
          {isListening && update ? displayString?.noteName ?? '—' : '—'}
        </Text>
        <Text style={[styles.frequency, { color: Colors.textSecondary }]}>
          {isListening && update ? `${update.frequency.toFixed(1)} Hz` : ''}
        </Text>
        <NeedleMeter cents={isListening ? cents : null} color={needleColor} isDark={darkMode} />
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
        <Text style={[styles.harmonicLabel, { color: Colors.textSecondary }]}>泛音</Text>
        {([false, 7, 9, 10] as const).map((hui) => (
          <TouchableOpacity
            key={String(hui)}
            style={[styles.huiBtn, { borderColor }, harmonicMode === hui && { backgroundColor: Colors.jade, borderColor: Colors.jade }]}
            onPress={() => setHarmonicMode(hui)}
          >
            <Text style={[styles.huiBtnText, { color: harmonicMode === hui ? '#fff' : Colors.textSecondary }]}>
              {hui === false ? '散音' : `${hui}徽`}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* 開始/停止 */}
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

  a4Row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 7,
    gap: 6,
    marginBottom: 8,
  },
  a4Label: { fontSize: 11, flex: 1 },
  a4Btn: { paddingHorizontal: 8, paddingVertical: 2 },
  a4BtnText: { fontSize: 18, lineHeight: 22 },
  a4Value: { fontSize: 14, fontWeight: '700', minWidth: 64, textAlign: 'center' },
  a4Preset: {
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 8,
  },
  a4PresetText: { fontSize: 11 },

  modePicker: {
    flexDirection: 'row',
    marginHorizontal: 16,
    borderRadius: 10,
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: 8,
  },
  modeBtn: { flex: 1, paddingVertical: 7, alignItems: 'center' },
  modeBtnText: { fontSize: 13, fontWeight: '500' },

  dashboard: { alignItems: 'center', flex: 1 },
  rippleContainer: { position: 'absolute', top: '12%', alignItems: 'center', justifyContent: 'center' },
  stringName: { fontSize: 16, fontWeight: '600', letterSpacing: 2, marginBottom: 2 },
  noteName: { fontSize: 48, fontWeight: '300', letterSpacing: 4, lineHeight: 56 },
  frequency: { fontSize: 12, marginBottom: 4 },
  centsLabel: { fontSize: 15, fontWeight: '500', marginTop: 6 },

  harmonicRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  harmonicLabel: { fontSize: 12 },
  huiBtn: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8, borderWidth: 1 },
  huiBtnText: { fontSize: 12, fontWeight: '500' },

  startBtn: { marginHorizontal: 16, marginBottom: 12, paddingVertical: 15, borderRadius: 14, alignItems: 'center' },
  startBtnText: { color: '#fff', fontSize: 17, fontWeight: '700', letterSpacing: 1 },
});
