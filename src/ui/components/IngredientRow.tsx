import React from 'react';
import { Pressable, View, Text, StyleSheet } from 'react-native';
import type { Ingredient } from '../../data/types';

type Props = {
  ingredient: Ingredient;
  onPress: (id: string) => void;
};

export default function IngredientRow({ ingredient, onPress }: Props) {
  return (
    <Pressable
      onPress={() => onPress(ingredient.id)}
      android_ripple={{ color: '#00000014' }}
      style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
    >
      <View style={styles.left}>
        <Text style={styles.zh}>{ingredient.zh}</Text>
        <Text style={styles.pinyin}>{ingredient.pinyin}</Text>
      </View>
      <Text style={styles.en} numberOfLines={2}>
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
    backgroundColor: '#fff',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#e5e5e5',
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
    color: '#111',
  },
  pinyin: {
    marginTop: 2,
    fontSize: 12,
    color: '#777',
  },
  en: {
    flexShrink: 0,
    maxWidth: '44%',
    fontSize: 15,
    color: '#333',
    textAlign: 'right',
  },
});
