import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

type Props = {
  title: string;
  titleEn: string;
  icon: string;
  children: React.ReactNode;
};

export default function InfoCard({ title, titleEn, icon, children }: Props) {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>
        <Text style={styles.icon}>{icon} </Text>
        {title} / {titleEn}
      </Text>
      <View style={styles.body}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#f7f7f7',
    borderRadius: 12,
    padding: 16,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    color: '#111',
    marginBottom: 10,
  },
  icon: {
    fontSize: 15,
  },
  body: {
    fontSize: 15,
    lineHeight: 22,
    color: '#222',
  },
});
