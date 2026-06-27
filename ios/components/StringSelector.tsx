import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Colors } from '@/constants/colors';
import { StringNote } from '@/constants/tunings';

type Props = {
  strings: StringNote[];
  selectedIndex: number;  // -1 = auto
  activeIndex: number;    // 目前偵測到的弦
  onSelect: (index: number) => void;
  isDark: boolean;
};

export function StringSelector({ strings, selectedIndex, activeIndex, onSelect, isDark }: Props) {
  const textColor = isDark ? Colors.textDark : Colors.text;
  const borderColor = isDark ? Colors.borderDark : Colors.border;
  const surfaceColor = isDark ? Colors.surfaceDark : Colors.surface;

  return (
    <View style={styles.container}>
      {strings.map((s, i) => {
        const isSelected = selectedIndex === i;
        const isActive = activeIndex === i && selectedIndex === -1;
        const highlight = isSelected || isActive;

        return (
          <TouchableOpacity
            key={i}
            style={[
              styles.dot,
              { borderColor: highlight ? Colors.jade : borderColor },
              highlight && { backgroundColor: Colors.jade },
            ]}
            onPress={() => onSelect(selectedIndex === i ? -1 : i)}
            activeOpacity={0.7}
          >
            <Text style={[styles.label, { color: highlight ? '#fff' : Colors.textSecondary }]}>
              {s.string}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
  },
  dot: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
  },
});
