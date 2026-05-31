import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

type Props = {
  zh: string;
  en: string;
  children?: React.ReactNode;
};

export default function CategorySection({ zh, en, children }: Props) {
  return (
    <View style={styles.section}>
      <Text style={styles.title}>
        {zh} / {en}
      </Text>
      <View style={styles.list}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    marginTop: 14,
  },
  title: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1f6feb',
    marginBottom: 8,
    paddingHorizontal: 4,
  },
  list: {
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#fff',
  },
});
