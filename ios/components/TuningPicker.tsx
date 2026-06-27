import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  ScrollView,
  StyleSheet,
  SafeAreaView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/colors';
import { TUNINGS, Tuning } from '@/constants/tunings';

type Props = {
  currentTuning: Tuning;
  onSelect: (tuning: Tuning) => void;
  isDark: boolean;
};

export function TuningPicker({ currentTuning, onSelect, isDark }: Props) {
  const [visible, setVisible] = useState(false);

  const bg = isDark ? Colors.backgroundDark : Colors.background;
  const textColor = isDark ? Colors.textDark : Colors.text;
  const surfaceColor = isDark ? Colors.surfaceDark : Colors.surface;
  const borderColor = isDark ? Colors.borderDark : Colors.border;

  const handleSelect = (tuning: Tuning) => {
    onSelect(tuning);
    setVisible(false);
  };

  return (
    <>
      {/* 觸發按鈕 */}
      <TouchableOpacity
        style={[styles.trigger, { borderColor: Colors.jade }]}
        onPress={() => setVisible(true)}
        activeOpacity={0.7}
      >
        <Text style={[styles.triggerText, { color: Colors.jade }]}>
          {currentTuning.nameZh}
        </Text>
        <Ionicons name="chevron-down" size={13} color={Colors.jade} />
      </TouchableOpacity>

      {/* 下拉選單 Modal */}
      <Modal
        visible={visible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setVisible(false)}
      >
        <SafeAreaView style={[styles.modal, { backgroundColor: bg }]}>
          {/* Modal 標題 */}
          <View style={[styles.modalHeader, { borderBottomColor: borderColor }]}>
            <Text style={[styles.modalTitle, { color: textColor }]}>選擇琴調</Text>
            <TouchableOpacity onPress={() => setVisible(false)}>
              <Ionicons name="close" size={24} color={textColor} />
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={styles.list}>
            {TUNINGS.map((tuning) => {
              const isSelected = currentTuning.id === tuning.id;
              return (
                <TouchableOpacity
                  key={tuning.id}
                  style={[
                    styles.item,
                    { borderBottomColor: borderColor },
                    isSelected && { backgroundColor: isDark ? '#1A2E24' : '#EDF7F2' },
                  ]}
                  onPress={() => handleSelect(tuning)}
                  activeOpacity={0.7}
                >
                  <View style={styles.itemLeft}>
                    <Text style={[styles.itemName, { color: isSelected ? Colors.jade : textColor }]}>
                      {tuning.nameZh}
                    </Text>
                    <Text style={[styles.itemAlias, { color: Colors.textSecondary }]}>
                      {tuning.alias}
                    </Text>
                    {/* 七弦音律 */}
                    <View style={styles.notesRow}>
                      {tuning.strings.map((s) => (
                        <Text key={s.string} style={[styles.noteChip, { color: Colors.textSecondary }]}>
                          {s.noteName.replace(/\d/, '')}
                        </Text>
                      ))}
                    </View>
                    <Text style={[styles.itemExamples, { color: Colors.textSecondary }]}>
                      {tuning.examples.slice(0, 2).join('　')}
                    </Text>
                  </View>
                  {isSelected && (
                    <Ionicons name="checkmark-circle" size={22} color={Colors.jade} />
                  )}
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  triggerText: { fontSize: 13, fontWeight: '600' },

  modal: { flex: 1 },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  modalTitle: { fontSize: 18, fontWeight: '700', letterSpacing: 1 },

  list: { paddingBottom: 24 },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  itemLeft: { flex: 1, gap: 3 },
  itemName: { fontSize: 17, fontWeight: '600' },
  itemAlias: { fontSize: 12 },
  notesRow: { flexDirection: 'row', gap: 6, marginVertical: 2 },
  noteChip: { fontSize: 11 },
  itemExamples: { fontSize: 11 },
});
