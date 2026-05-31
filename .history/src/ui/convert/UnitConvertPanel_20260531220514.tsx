import React, { useMemo, useState } from 'react';
import { View, Text, Pressable, TextInput, StyleSheet } from 'react-native';
import type { MeasureUnit } from '../../data/types';
import { unitsByType } from '../../data/repository';
import { convertUnit, formatResult } from '../../lib/conversion';
import UnitPicker from '../components/UnitPicker';
import ResultCard from '../components/ResultCard';
import { useT } from '../../i18n';
import { useTheme } from '../../theme/useTheme';
import { useSettings } from '../../store/settings';

// theme-aware colors are applied via useTheme

export default function UnitConvertPanel() {
  const [category, setCategory] = useState<'WEIGHT' | 'VOLUME'>('WEIGHT');
  const weightUnits = unitsByType('WEIGHT');
  const volumeUnits = unitsByType('VOLUME');

  const units = category === 'WEIGHT' ? weightUnits : volumeUnits;

  const defaultFrom = category === 'WEIGHT' ? units.find(u => u.id === 'g') ?? units[0] : units.find(u => u.id === 'ml') ?? units[0];
  // default To depends on measurementSystem for volume per spec §6.1
  const { settings } = useSettings();
  const defaultTo = (() => {
    if (category === 'WEIGHT') return units.find((u) => u.id === 'jin') ?? units[1];
    // VOLUME
    if (settings.measurementSystem === 'NZ') return units.find((u) => u.id === 'cup_metric') ?? units[1];
    if (settings.measurementSystem === 'AU') return units.find((u) => u.id === 'tbsp_au') ?? units[1];
    if (settings.measurementSystem === 'US') return units.find((u) => u.id === 'cup_us') ?? units[1];
    return units[1];
  })();

  const [fromUnit, setFromUnit] = useState<MeasureUnit>(defaultFrom!);
  const [toUnit, setToUnit] = useState<MeasureUnit>(defaultTo!);
  const [valueText, setValueText] = useState('');
  const [showFromPicker, setShowFromPicker] = useState(false);
  const [showToPicker, setShowToPicker] = useState(false);

  // When category changes, reset units to sensible defaults
  React.useEffect(() => {
    setFromUnit(defaultFrom!);
    setToUnit(defaultTo!);
    setValueText('');
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category]);

  const normalizedValueText = valueText.replace(',', '.');
  const numeric = Number(normalizedValueText);

  const result = useMemo(() => {
    if (!normalizedValueText) return null;
    if (!Number.isFinite(numeric)) return null;
    const r = convertUnit(numeric, fromUnit, toUnit);
    return r === null ? null : formatResult(r);
  }, [normalizedValueText, numeric, fromUnit, toUnit]);

  const t = useT();
  const { colors } = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}> 
      <View style={styles.chips}>
        <Pressable onPress={() => setCategory('WEIGHT')} style={[styles.chip, category === 'WEIGHT' && { backgroundColor: colors.primary }] }>
          <Text style={[styles.chipText, category === 'WEIGHT' && { color: colors.primaryOn }]}>{t('convert.weight')}</Text>
        </Pressable>
        <Pressable onPress={() => setCategory('VOLUME')} style={[styles.chip, category === 'VOLUME' && { backgroundColor: colors.primary }] }>
          <Text style={[styles.chipText, category === 'VOLUME' && { color: colors.primaryOn }]}>{t('convert.volume')}</Text>
        </Pressable>
      </View>

      <TextInput
        style={[styles.input, { borderBottomColor: colors.border, color: colors.text }]}
        keyboardType="numeric"
        placeholder={t('convert.enterValue')}
        placeholderTextColor={colors.textMuted}
        value={valueText}
        onChangeText={setValueText}
      />

      <View style={styles.row}>
        <Pressable style={[styles.unitBtn, { backgroundColor: colors.surface }]} onPress={() => setShowFromPicker(true)}>
          <Text style={[styles.unitLabel, { color: colors.textMuted }]}>{t('convert.from')}</Text>
          <Text style={[styles.unitValue, { color: colors.text }]}>{fromUnit.zh} • {fromUnit.id}</Text>
        </Pressable>

        <Pressable style={[styles.unitBtn, { backgroundColor: colors.surface }]} onPress={() => setShowToPicker(true)}>
          <Text style={[styles.unitLabel, { color: colors.textMuted }]}>{t('convert.to')}</Text>
          <Text style={[styles.unitValue, { color: colors.text }]}>{toUnit.zh} • {toUnit.id}</Text>
        </Pressable>
      </View>

      <View style={{ marginTop: 16 }}>
        <ResultCard
          left={normalizedValueText ? `${normalizedValueText} ${fromUnit.zh}` : ''}
          right={result ? `${result} ${toUnit.id}` : ''}
          placeholder={t('convert.resultPlaceholder')}
        />
      </View>

      <UnitPicker
        visible={showFromPicker}
        onClose={() => setShowFromPicker(false)}
        units={units}
        value={fromUnit}
        onChange={(u) => setFromUnit(u)}
        title={t('convert.from')}
      />

      <UnitPicker
        visible={showToPicker}
        onClose={() => setShowToPicker(false)}
        units={units}
        value={toUnit}
        onChange={(u) => setToUnit(u)}
        title={t('convert.to')}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, flex: 1 },
  chips: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  chip: { paddingVertical: 8, paddingHorizontal: 12, borderRadius: 20, backgroundColor: '#f0f0f0' },
  chipActive: { backgroundColor: MAIN_COLOR },
  chipText: { color: '#333' },
  chipTextActive: { color: '#fff' },
  input: { fontSize: 24, padding: 12, borderBottomWidth: 1, borderBottomColor: '#ddd', marginBottom: 12 },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  unitBtn: { flex: 1, padding: 12, borderRadius: 8, backgroundColor: '#fff', alignItems: 'center' },
  unitLabel: { fontSize: 12, color: '#666' },
  unitValue: { fontSize: 16, marginTop: 4 },
});
