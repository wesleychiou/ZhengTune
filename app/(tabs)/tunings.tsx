import React from 'react';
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
import { useTunerStore } from '@/store/useTunerStore';

export default function TuningsScreen() {
  const { currentTuning, setTuning, darkMode } = useTunerStore();
  const bg = darkMode ? Colors.backgroundDark : Colors.background;
  const textColor = darkMode ? Colors.textDark : Colors.text;
  const surfaceColor = darkMode ? Colors.surfaceDark : Colors.surface;
  const borderColor = darkMode ? Colors.borderDark : Colors.border;

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: bg }]}>
      <Text style={[styles.pageTitle, { color: textColor }]}>琴調庫</Text>
      <ScrollView contentContainerStyle={styles.list}>
        {TUNINGS.map((tuning) => {
          const isSelected = currentTuning.id === tuning.id;
          return (
            <TouchableOpacity
              key={tuning.id}
              style={[
                styles.card,
                { backgroundColor: surfaceColor, borderColor: isSelected ? Colors.jade : borderColor },
                isSelected && { borderWidth: 1.5 },
              ]}
              onPress={() => setTuning(tuning)}
              activeOpacity={0.8}
            >
              {/* 標題行 */}
              <View style={styles.cardHeader}>
                <View>
                  <Text style={[styles.cardName, { color: isSelected ? Colors.jade : textColor }]}>
                    {tuning.nameZh}
                  </Text>
                  <Text style={[styles.cardAlias, { color: Colors.textSecondary }]}>
                    {tuning.alias}
                  </Text>
                </View>
                {isSelected && (
                  <Ionicons name="checkmark-circle" size={22} color={Colors.jade} />
                )}
              </View>

              {/* 七弦音律 */}
              <View style={[styles.stringsRow, { borderTopColor: borderColor }]}>
                {tuning.strings.map((s) => (
                  <View key={s.string} style={styles.stringCell}>
                    <Text style={[styles.stringNum, { color: Colors.textSecondary }]}>
                      {s.string}
                    </Text>
                    <Text style={[styles.stringNote, { color: textColor }]}>
                      {s.noteName.replace(/\d/, '')}
                    </Text>
                    <Text style={[styles.stringSolfege, { color: Colors.textSecondary }]}>
                      {s.solfege}
                    </Text>
                  </View>
                ))}
              </View>

              {/* 適用曲目 */}
              <View style={styles.examplesRow}>
                <Ionicons name="musical-note-outline" size={12} color={Colors.textSecondary} />
                <Text style={[styles.examples, { color: Colors.textSecondary }]}>
                  {tuning.examples.join('　')}
                </Text>
              </View>
            </TouchableOpacity>
          );
        })}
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
    paddingBottom: 12,
  },
  list: { paddingHorizontal: 16, paddingBottom: 24, gap: 12 },
  card: {
    borderRadius: 14,
    borderWidth: 1,
    overflow: 'hidden',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 14,
  },
  cardName: { fontSize: 18, fontWeight: '700', letterSpacing: 1 },
  cardAlias: { fontSize: 12, marginTop: 2 },

  stringsRow: {
    flexDirection: 'row',
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingVertical: 10,
    paddingHorizontal: 8,
  },
  stringCell: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  stringNum: { fontSize: 10 },
  stringNote: { fontSize: 14, fontWeight: '600' },
  stringSolfege: { fontSize: 10 },

  examplesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 14,
    paddingBottom: 12,
  },
  examples: { fontSize: 12 },
});
