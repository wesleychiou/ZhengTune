import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/colors';
import { TUNINGS, Tuning } from '@/constants/tunings';
import { PIECES } from '@/constants/pieces';
import { useTunerStore } from '@/store/useTunerStore';

type Tab = 'tuning' | 'piece';

export default function TuningsScreen() {
  const { currentTuning, setTuning, darkMode } = useTunerStore();
  const [activeTab, setActiveTab] = useState<Tab>('tuning');

  const bg = darkMode ? Colors.backgroundDark : Colors.background;
  const textColor = darkMode ? Colors.textDark : Colors.text;
  const surfaceColor = darkMode ? Colors.surfaceDark : Colors.surface;
  const borderColor = darkMode ? Colors.borderDark : Colors.border;

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: bg }]}>
      <Text style={[styles.pageTitle, { color: textColor }]}>琴調庫</Text>

      {/* 分頁切換 */}
      <View style={[styles.segmented, { backgroundColor: surfaceColor, borderColor }]}>
        {([['tuning', '依調名'], ['piece', '依曲名']] as [Tab, string][]).map(([key, label]) => (
          <TouchableOpacity
            key={key}
            style={[styles.segBtn, activeTab === key && { backgroundColor: Colors.jade }]}
            onPress={() => setActiveTab(key)}
          >
            <Text style={[styles.segBtnText, { color: activeTab === key ? '#fff' : Colors.textSecondary }]}>
              {label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {activeTab === 'tuning' ? (
        <TuningList
          currentTuning={currentTuning}
          setTuning={setTuning}
          textColor={textColor}
          surfaceColor={surfaceColor}
          borderColor={borderColor}
        />
      ) : (
        <PieceList
          currentTuning={currentTuning}
          setTuning={setTuning}
          textColor={textColor}
          surfaceColor={surfaceColor}
          borderColor={borderColor}
        />
      )}
    </SafeAreaView>
  );
}

// ── 依調名 ────────────────────────────────────────────

function TuningList({ currentTuning, setTuning, textColor, surfaceColor, borderColor }: {
  currentTuning: Tuning;
  setTuning: (t: Tuning) => void;
  textColor: string; surfaceColor: string; borderColor: string;
}) {
  return (
    <ScrollView contentContainerStyle={styles.list}>
      {TUNINGS.map((tuning) => {
        const isSelected = currentTuning.id === tuning.id;
        return (
          <TouchableOpacity
            key={tuning.id}
            style={[
              styles.tuningCard,
              { backgroundColor: surfaceColor, borderColor: isSelected ? Colors.jade : borderColor },
              isSelected && { borderWidth: 1.5 },
            ]}
            onPress={() => setTuning(tuning)}
            activeOpacity={0.8}
          >
            <View style={styles.cardHeader}>
              <View>
                <Text style={[styles.cardName, { color: isSelected ? Colors.jade : textColor }]}>
                  {tuning.nameZh}
                </Text>
                <Text style={[styles.cardAlias, { color: Colors.textSecondary }]}>
                  {tuning.alias}
                </Text>
              </View>
              {isSelected && <Ionicons name="checkmark-circle" size={22} color={Colors.jade} />}
            </View>

            <View style={[styles.stringsRow, { borderTopColor: borderColor }]}>
              {tuning.strings.map((s) => (
                <View key={s.string} style={styles.stringCell}>
                  <Text style={[styles.stringNum, { color: Colors.textSecondary }]}>{s.string}</Text>
                  <Text style={[styles.stringNote, { color: textColor }]}>{s.noteName.replace(/\d/, '')}</Text>
                  <Text style={[styles.stringSolfege, { color: Colors.textSecondary }]}>{s.solfege}</Text>
                </View>
              ))}
            </View>

            <View style={styles.examplesRow}>
              <Ionicons name="musical-note-outline" size={11} color={Colors.textSecondary} />
              <Text style={[styles.examples, { color: Colors.textSecondary }]}>
                {tuning.examples.slice(0, 3).join('　')}
              </Text>
            </View>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

// ── 依曲名 ────────────────────────────────────────────

function PieceList({ currentTuning, setTuning, textColor, surfaceColor, borderColor }: {
  currentTuning: Tuning;
  setTuning: (t: Tuning) => void;
  textColor: string; surfaceColor: string; borderColor: string;
}) {
  const tuningMap = Object.fromEntries(TUNINGS.map((t) => [t.id, t]));

  return (
    <ScrollView contentContainerStyle={styles.list}>
      {PIECES.map((piece, i) => {
        const tuning = tuningMap[piece.tuningId];
        if (!tuning) return null;
        const isCurrentTuning = currentTuning.id === piece.tuningId;

        return (
          <TouchableOpacity
            key={i}
            style={[styles.pieceCard, { backgroundColor: surfaceColor, borderColor }]}
            onPress={() => setTuning(tuning)}
            activeOpacity={0.8}
          >
            <View style={styles.pieceLeft}>
              <View style={styles.pieceNameRow}>
                <Text style={[styles.pieceName, { color: textColor }]}>{piece.name}</Text>
                <Text style={[styles.pieceDynasty, { color: Colors.textSecondary }]}>{piece.dynasty}</Text>
              </View>
              <Text style={[styles.pieceDesc, { color: Colors.textSecondary }]} numberOfLines={1}>
                {piece.description}
              </Text>
            </View>
            <TouchableOpacity
              style={[
                styles.tuningChip,
                { borderColor: isCurrentTuning ? Colors.jade : borderColor },
                isCurrentTuning && { backgroundColor: Colors.jade },
              ]}
              onPress={() => setTuning(tuning)}
            >
              <Text style={[styles.tuningChipText, { color: isCurrentTuning ? '#fff' : Colors.textSecondary }]}>
                {tuning.nameZh}
              </Text>
            </TouchableOpacity>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  pageTitle: {
    fontSize: 22, fontWeight: '700', letterSpacing: 2,
    paddingHorizontal: 20, paddingTop: 16, paddingBottom: 10,
  },
  segmented: {
    flexDirection: 'row', marginHorizontal: 16,
    borderRadius: 10, borderWidth: 1, overflow: 'hidden', marginBottom: 12,
  },
  segBtn: { flex: 1, paddingVertical: 9, alignItems: 'center' },
  segBtnText: { fontSize: 14, fontWeight: '500' },

  list: { paddingHorizontal: 16, paddingBottom: 24, gap: 10 },

  // 調名卡片
  tuningCard: { borderRadius: 14, borderWidth: 1, overflow: 'hidden' },
  cardHeader: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', padding: 14,
  },
  cardName: { fontSize: 17, fontWeight: '700', letterSpacing: 1 },
  cardAlias: { fontSize: 12, marginTop: 2 },
  stringsRow: {
    flexDirection: 'row', borderTopWidth: StyleSheet.hairlineWidth,
    paddingVertical: 8, paddingHorizontal: 8,
  },
  stringCell: { flex: 1, alignItems: 'center', gap: 2 },
  stringNum: { fontSize: 9 },
  stringNote: { fontSize: 13, fontWeight: '600' },
  stringSolfege: { fontSize: 9 },
  examplesRow: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: 14, paddingBottom: 12,
  },
  examples: { fontSize: 11 },

  // 曲名卡片
  pieceCard: {
    flexDirection: 'row', alignItems: 'center',
    borderRadius: 12, borderWidth: 1,
    paddingHorizontal: 14, paddingVertical: 11, gap: 10,
  },
  pieceLeft: { flex: 1 },
  pieceNameRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 3 },
  pieceName: { fontSize: 16, fontWeight: '600' },
  pieceDynasty: { fontSize: 11 },
  pieceDesc: { fontSize: 12 },
  tuningChip: {
    paddingHorizontal: 10, paddingVertical: 5,
    borderRadius: 10, borderWidth: 1,
  },
  tuningChipText: { fontSize: 12, fontWeight: '600' },
});
