import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';
import { Audio } from 'expo-av';
import * as Haptics from 'expo-haptics';
import { Colors } from '@/constants/colors';
import { useTunerStore } from '@/store/useTunerStore';

// 板眼模式：每拍幾個眼
const BEAT_PATTERNS = [
  { label: '一板三眼', beats: 4, description: '慢板 / 4/4' },
  { label: '一板一眼', beats: 2, description: '中板 / 2/4' },
  { label: '流水板', beats: 1, description: '散板 / 1/4' },
];

const MIN_BPM = 30;
const MAX_BPM = 180;

export default function MetronomeScreen() {
  const { hapticEnabled, darkMode } = useTunerStore();
  const [bpm, setBpm] = useState(60);
  const [isPlaying, setIsPlaying] = useState(false);
  const [beatIndex, setBeatIndex] = useState(0);
  const [patternIndex, setPatternIndex] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const currentBeatRef = useRef(0);

  const bg = darkMode ? Colors.backgroundDark : Colors.background;
  const textColor = darkMode ? Colors.textDark : Colors.text;
  const surfaceColor = darkMode ? Colors.surfaceDark : Colors.surface;
  const borderColor = darkMode ? Colors.borderDark : Colors.border;

  const pattern = BEAT_PATTERNS[patternIndex];

  const tick = useCallback(() => {
    const beat = currentBeatRef.current;
    setBeatIndex(beat);

    if (hapticEnabled) {
      if (beat === 0) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
      } else {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
    }

    currentBeatRef.current = (beat + 1) % pattern.beats;
  }, [hapticEnabled, pattern.beats]);

  useEffect(() => {
    if (isPlaying) {
      currentBeatRef.current = 0;
      tick();
      intervalRef.current = setInterval(tick, (60 / bpm) * 1000);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
      setBeatIndex(0);
      currentBeatRef.current = 0;
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isPlaying, bpm, patternIndex]);

  const adjustBpm = (delta: number) => {
    setBpm((prev) => Math.max(MIN_BPM, Math.min(MAX_BPM, prev + delta)));
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: bg }]}>
      <Text style={[styles.pageTitle, { color: textColor }]}>禪意節拍</Text>

      {/* 板眼模式 */}
      <View style={styles.patternRow}>
        {BEAT_PATTERNS.map((p, i) => (
          <TouchableOpacity
            key={i}
            style={[
              styles.patternBtn,
              { borderColor },
              patternIndex === i && { backgroundColor: Colors.jade, borderColor: Colors.jade },
            ]}
            onPress={() => {
              setPatternIndex(i);
              setIsPlaying(false);
            }}
          >
            <Text style={[styles.patternLabel, { color: patternIndex === i ? '#fff' : textColor }]}>
              {p.label}
            </Text>
            <Text style={[styles.patternDesc, { color: patternIndex === i ? 'rgba(255,255,255,0.7)' : Colors.textSecondary }]}>
              {p.description}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* 拍子視覺 */}
      <View style={styles.beatsVisual}>
        {Array.from({ length: pattern.beats }).map((_, i) => (
          <View
            key={i}
            style={[
              styles.beatDot,
              { borderColor },
              isPlaying && beatIndex === i && {
                backgroundColor: i === 0 ? Colors.cinnabar : Colors.jade,
                borderColor: i === 0 ? Colors.cinnabar : Colors.jade,
              },
            ]}
          />
        ))}
      </View>

      {/* BPM 顯示 */}
      <View style={styles.bpmSection}>
        <Text style={[styles.bpmNumber, { color: textColor }]}>{bpm}</Text>
        <Text style={[styles.bpmUnit, { color: Colors.textSecondary }]}>BPM</Text>
      </View>

      {/* BPM 調整 */}
      <View style={styles.bpmControls}>
        {[-10, -1, +1, +10].map((delta) => (
          <TouchableOpacity
            key={delta}
            style={[styles.bpmBtn, { backgroundColor: surfaceColor, borderColor }]}
            onPress={() => adjustBpm(delta)}
            activeOpacity={0.7}
          >
            <Text style={[styles.bpmBtnText, { color: textColor }]}>
              {delta > 0 ? `+${delta}` : delta}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* 開始/停止 */}
      <TouchableOpacity
        style={[styles.playBtn, { backgroundColor: isPlaying ? Colors.cinnabar : Colors.jade }]}
        onPress={() => setIsPlaying((p) => !p)}
        activeOpacity={0.85}
      >
        <Text style={styles.playBtnText}>{isPlaying ? '停止' : '開始'}</Text>
      </TouchableOpacity>

      <Text style={[styles.note, { color: Colors.textSecondary }]}>
        板（強拍）以硃砂紅顯示，眼（弱拍）以翡翠綠顯示
      </Text>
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
    paddingBottom: 16,
  },
  patternRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 8,
    marginBottom: 32,
  },
  patternBtn: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
    alignItems: 'center',
  },
  patternLabel: { fontSize: 13, fontWeight: '600', marginBottom: 2 },
  patternDesc: { fontSize: 10 },

  beatsVisual: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 16,
    marginBottom: 40,
    minHeight: 40,
  },
  beatDot: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 2,
  },

  bpmSection: { alignItems: 'center', marginBottom: 24 },
  bpmNumber: { fontSize: 80, fontWeight: '200', lineHeight: 90 },
  bpmUnit: { fontSize: 16 },

  bpmControls: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 10,
    marginBottom: 40,
    paddingHorizontal: 20,
  },
  bpmBtn: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  bpmBtnText: { fontSize: 16, fontWeight: '500' },

  playBtn: {
    marginHorizontal: 20,
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
    marginBottom: 20,
  },
  playBtnText: { color: '#fff', fontSize: 17, fontWeight: '700', letterSpacing: 1 },

  note: { fontSize: 12, textAlign: 'center', paddingHorizontal: 20, lineHeight: 18 },
});
