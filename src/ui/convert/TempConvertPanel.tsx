import React, { useMemo, useState } from 'react';
import { View, Text, TextInput, StyleSheet, ScrollView } from 'react-native';
import { cToF, fToC, formatResult } from '../../lib/conversion';
import { ovenTable } from '../../data/repository';

export default function TempConvertPanel() {
  const [source, setSource] = useState<{ side: 'C' | 'F'; text: string }>({
    side: 'C',
    text: '',
  });

  const parsed = useMemo(() => {
    if (!source.text) {
      return null;
    }

    const normalized = source.text.replace(',', '.');
    const value = Number(normalized);

    return Number.isFinite(value) ? value : null;
  }, [source.text]);

  const onCChange = (t: string) => {
    setSource({ side: 'C', text: t });
  };

  const onFChange = (t: string) => {
    setSource({ side: 'F', text: t });
  };

  const ovens = ovenTable();

  const cText = useMemo(() => {
    if (!source.text) {
      return '';
    }

    if (source.side === 'C') {
      return source.text;
    }

    if (parsed === null) {
      return '';
    }

    return formatResult(fToC(parsed));
  }, [parsed, source.side, source.text]);

  const fText = useMemo(() => {
    if (!source.text) {
      return '';
    }

    if (source.side === 'F') {
      return source.text;
    }

    if (parsed === null) {
      return '';
    }

    return formatResult(cToF(parsed));
  }, [parsed, source.side, source.text]);

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16 }}>
      <View style={styles.rowInputs}>
        <View style={styles.inputWrap}>
          <Text style={styles.label}>°C</Text>
          <TextInput style={styles.input} keyboardType="numeric" value={cText} onChangeText={onCChange} placeholder="°C" />
        </View>

        <View style={styles.inputWrap}>
          <Text style={styles.label}>°F</Text>
          <TextInput style={styles.input} keyboardType="numeric" value={fText} onChangeText={onFChange} placeholder="°F" />
        </View>
      </View>

      <Text style={styles.sectionTitle}>烤箱档位对照表</Text>
      <View style={styles.table}>
        {ovens.map((row) => (
          <View key={row.gasMark} style={styles.tableRow}>
            <Text style={styles.cell}>{row.gasMark}</Text>
            <Text style={styles.cell}>{row.celsius}°C</Text>
            <Text style={styles.cell}>{row.fahrenheit}°F</Text>
          </View>
        ))}
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>炉灶火候(stovetop heat)</Text>
        <Text style={styles.small}>温度仅供参考,以菜谱与实际锅具为准。</Text>
        <Text style={styles.cardBody}>
          大火 / High — 爆炒、煮沸、快速收汁
          {'\n'}中火 / Medium — 日常炒制、煎、烧
          {'\n'}小火 / Low — 慢炖、煨、收汁、保温
          {'\n'}微火 / Very Low — 长时间炖煮、保温
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  rowInputs: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  inputWrap: { flex: 1 },
  label: { fontSize: 12, color: '#666' },
  input: { fontSize: 24, padding: 8, borderBottomWidth: 1, borderBottomColor: '#ddd' },
  sectionTitle: { fontSize: 16, fontWeight: '600', marginTop: 12, marginBottom: 8 },
  table: { backgroundColor: '#fff', borderRadius: 8, paddingVertical: 8, marginBottom: 12 },
  tableRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10, paddingHorizontal: 12 },
  cell: { width: '33%', textAlign: 'center' },
  card: { backgroundColor: '#fff', padding: 12, borderRadius: 8 },
  cardTitle: { fontWeight: '700', fontSize: 14, marginBottom: 6 },
  small: { fontSize: 12, color: '#666', marginBottom: 8 },
  cardBody: { fontSize: 13, lineHeight: 20 },
});
