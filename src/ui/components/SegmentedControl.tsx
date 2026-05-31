import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';

type Props = {
  values: [string, string];
  selectedIndex: number;
  onChange: (idx: number) => void;
};

export default function SegmentedControl({ values, selectedIndex, onChange }: Props) {
  return (
    <View style={styles.row}>
      {values.map((v, i) => (
        <Pressable
          key={v}
          onPress={() => onChange(i)}
          style={[styles.button, selectedIndex === i && styles.buttonActive]}
          accessibilityRole="button"
        >
          <Text style={[styles.text, selectedIndex === i && styles.textActive]}>{v}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: '#f0f0f0',
  },
  button: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
  },
  buttonActive: {
    backgroundColor: '#e07a3c',
  },
  text: {
    color: '#333',
    fontSize: 16,
  },
  textActive: {
    color: '#fff',
    fontWeight: '600',
  },
});
