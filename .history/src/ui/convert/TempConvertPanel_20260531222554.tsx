import React, { useMemo, useState } from 'react';
import { View, Text, TextInput, StyleSheet, ScrollView } from 'react-native';
import { cToF, fToC, formatResult } from '../../lib/conversion';
import { ovenTable } from '../../data/repository';
import { useT } from '../../i18n';
import { useTheme } from '../../theme/useTheme';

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
  const t = useT();
  const { colors } = useTheme();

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
    <ScrollView style={[styles.container, { backgroundColor: colors.bg }]} contentContainerStyle={{ padding: 16 }}>
      <View style={styles.rowInputs}>
        <View style={styles.inputWrap}>
          <Text style={[styles.label, { color: colors.textMuted }]}>°C</Text>
          <TextInput style={[styles.input, { color: colors.text }]} keyboardType="numeric" value={cText} onChangeText={onCChange} placeholder="°C" placeholderTextColor={colors.textMuted} />
        </View>

        <View style={styles.inputWrap}>
          <Text style={[styles.label, { color: colors.textMuted }]}>°F</Text>
          <TextInput style={[styles.input, { color: colors.text }]} keyboardType="numeric" value={fText} onChangeText={onFChange} placeholder="°F" placeholderTextColor={colors.textMuted} />
        </View>
      </View>
      <Text style={[styles.sectionTitle, { color: colors.text }]}>{t('convert.ovenTable.celsius')} / {t('convert.ovenTable.fahrenheit')} — {t('convert.ovenTable.gasMark')}</Text>
      <View style={[styles.table, { backgroundColor: colors.surface, borderColor: colors.border }]}> 
        {ovens.map((row) => (
          <View key={row.gasMark} style={styles.tableRow}>
            <Text style={[styles.cell, { color: colors.text }]}>{row.gasMark}</Text>
            <Text style={[styles.cell, { color: colors.text }]}>{row.celsius}°C</Text>
            <Text style={[styles.cell, { color: colors.text }]}>{row.fahrenheit}°F</Text>
          </View>
        ))}
      </View>
      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }] }>
        <Text style={[styles.cardTitle, { color: colors.text }]}>{t('convert.stovetop.title')} ({t('convert.stovetop.subtitle')})</Text>
        <Text style={[styles.small, { color: colors.textMuted }]}>{t('convert.stovetop.subtitle')}</Text>
        <Text style={[styles.cardBody, { color: colors.text }]}>
          {t('convert.stovetop.high')}
          {'\n'}{t('convert.stovetop.medium')}
          {'\n'}{t('convert.stovetop.low')}
          {'\n'}{t('convert.stovetop.veryLow')}
        </Text>
      </View>
    </ScrollView>
  );
}

// pull hooks here
const _useHooks = () => {
  const t = useT();
  const theme = useTheme();
  return { t, ...theme };
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  rowInputs: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  inputWrap: { flex: 1 },
  label: { fontSize: 12 },
  input: { fontSize: 24, padding: 8, borderBottomWidth: 1 },
  sectionTitle: { fontSize: 16, fontWeight: '600', marginTop: 12, marginBottom: 8 },
  table: { borderRadius: 8, paddingVertical: 8, marginBottom: 12, borderWidth: StyleSheet.hairlineWidth },
  tableRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10, paddingHorizontal: 12 },
  cell: { width: '33%', textAlign: 'center' },
  card: { padding: 12, borderRadius: 8, borderWidth: StyleSheet.hairlineWidth },
  cardTitle: { fontWeight: '700', fontSize: 14, marginBottom: 6 },
  small: { fontSize: 12, marginBottom: 8 },
  cardBody: { fontSize: 13, lineHeight: 20 },
});
