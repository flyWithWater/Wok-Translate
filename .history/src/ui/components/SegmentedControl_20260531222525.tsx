import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useTheme } from '../../theme/useTheme';

type Props = {
  values: [string, string];
  selectedIndex: number;
  onChange: (idx: number) => void;
};

export default function SegmentedControl({ values, selectedIndex, onChange }: Props) {
  const { colors } = useTheme();
  return (
    <View style={[styles.row, { backgroundColor: colors.surface }] }>
      {values.map((v, i) => (
        <Pressable
          key={v}
          onPress={() => onChange(i)}
          style={[
            styles.button,
            selectedIndex === i && { backgroundColor: colors.primary },
          ]}
          accessibilityRole="button"
        >
          <Text
            style={[
              styles.text,
              { color: colors.text },
              selectedIndex === i && { color: colors.primaryOn, fontWeight: '600' },
            ]}
          >
            {v}
          </Text>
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
  },
  button: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
  },
  text: {
    fontSize: 16,
  },
});
