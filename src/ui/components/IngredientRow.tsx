import React from 'react';
import { Pressable, View, Text, StyleSheet } from 'react-native';
import type { Ingredient } from '../../data/types';
import { useTheme } from '../../theme/useTheme';

type Props = {
  ingredient: Ingredient;
  onPress: (id: string) => void;
};

export default function IngredientRow({ ingredient, onPress }: Props) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={() => onPress(ingredient.id)}
      android_ripple={{ color: colors.border }}
      style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
    >
      <View style={styles.left}>
        <Text style={[styles.zh, { color: colors.text }]}>{ingredient.zh}</Text>
        <Text style={[styles.pinyin, { color: colors.textMuted }]}>{ingredient.pinyin}</Text>
      </View>
      <Text style={[styles.en, { color: colors.text }]} numberOfLines={2}>
        {ingredient.en}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 56,
    paddingVertical: 14,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  rowPressed: {
    opacity: 0.72,
  },
  left: {
    flex: 1,
    paddingRight: 12,
  },
  zh: {
    fontSize: 18,
    fontWeight: '600',
  },
  pinyin: {
    marginTop: 2,
    fontSize: 12,
  },
  en: {
    flexShrink: 0,
    maxWidth: '44%',
    fontSize: 15,
    textAlign: 'right',
  },
});
