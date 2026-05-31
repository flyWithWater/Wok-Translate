import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

type Props = {
  left?: string;
  right?: string;
  placeholder?: string;
};

export default function ResultCard({ left, right, placeholder = '—' }: Props) {
  const show = left && right;
  return (
    <View style={styles.card}>
      {show ? (
        <Text style={styles.text}>{left} = {right}</Text>
      ) : (
        <Text style={styles.text}>{placeholder}</Text>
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
