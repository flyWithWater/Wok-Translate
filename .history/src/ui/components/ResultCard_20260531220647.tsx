import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../../theme/useTheme';

type Props = {
  left?: string;
  right?: string;
  placeholder?: string;
};

export default function ResultCard({ left, right, placeholder = '—' }: Props) {
  const show = left && right;
  const { colors } = useTheme();
  return (
    <View style={[styles.card, { backgroundColor: colors.surface }]}> 
      {show ? (
        <Text style={[styles.text, { color: colors.text }]}>{left} = {right}</Text>
      ) : (
        <Text style={[styles.text, { color: colors.textMuted }]}>{placeholder}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 16,
    borderRadius: 8,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    fontSize: 28,
    fontWeight: '600',
  },
});
