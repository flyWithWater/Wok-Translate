import React from 'react';
import { View, Pressable, Text, StyleSheet } from 'react-native';
import { useTheme } from '../../theme/useTheme';

type Option = { value: string; label: string; description?: string };

export default function RadioGroup({ options, value, onChange }: { options: Option[]; value: string; onChange: (v: string) => void }) {
  const { colors } = useTheme();
  return (
    <View style={styles.list}>
      {options.map((opt) => (
        <Pressable key={opt.value} onPress={() => onChange(opt.value)} style={({ pressed }) => [styles.row, pressed && { opacity: 0.8 }]}> 
          <View style={styles.left}>
            <Text style={[styles.label, { color: colors.text }]}>{opt.label}</Text>
            {opt.description ? <Text style={[styles.desc, { color: colors.textMuted }]}>{opt.description}</Text> : null}
          </View>
          <View style={[styles.radioOuter, { borderColor: colors.border }]}>
            {value === opt.value ? <View style={[styles.radioInner, { backgroundColor: colors.primary }]} /> : null}
          </View>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: 8, width: '100%' },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 10, width: '100%' },
  left: { flex: 1 },
  label: { fontSize: 16 },
  desc: { fontSize: 12, marginTop: 4 },
  radioOuter: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  radioInner: { width: 12, height: 12, borderRadius: 6 },
});
