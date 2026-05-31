import React, { useMemo, useState } from 'react';
import { View, Text, Pressable, TextInput, StyleSheet } from 'react-native';
import type { MeasureUnit } from '../../data/types';
import { unitsByType } from '../../data/repository';
import { convertUnit, formatResult } from '../../lib/conversion';
import UnitPicker from '../components/UnitPicker';
import ResultCard from '../components/ResultCard';

const MAIN_COLOR = '#e07a3c';

export default function UnitConvertPanel() {
  const [category, setCategory] = useState<'WEIGHT' | 'VOLUME'>('WEIGHT');
  const weightUnits = unitsByType('WEIGHT');
  const volumeUnits = unitsByType('VOLUME');

  const units = category === 'WEIGHT' ? weightUnits : volumeUnits;

  const defaultFrom = category === 'WEIGHT' ? units.find(u => u.id === 'g') ?? units[0] : units.find(u => u.id === 'ml') ?? units[0];
  const defaultTo = category === 'WEIGHT' ? units.find(u => u.id === 'jin') ?? units[1] : units.find(u => u.id === 'cup_metric') ?? units[1];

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

  return (
    <View style={styles.container}>
      <View style={styles.chips}>
        <Pressable onPress={() => setCategory('WEIGHT')} style={[styles.chip, category === 'WEIGHT' && styles.chipActive]}>
          <Text style={[styles.chipText, category === 'WEIGHT' && styles.chipTextActive]}>重量</Text>
        </Pressable>
        <Pressable onPress={() => setCategory('VOLUME')} style={[styles.chip, category === 'VOLUME' && styles.chipActive]}>
          <Text style={[styles.chipText, category === 'VOLUME' && styles.chipTextActive]}>体积</Text>
        </Pressable>
      </View>

      <TextInput
        style={styles.input}
        keyboardType="numeric"
        placeholder="输入数值"
        value={valueText}
        onChangeText={setValueText}
      />

      <View style={styles.row}>
        <Pressable style={styles.unitBtn} onPress={() => setShowFromPicker(true)}>
          <Text style={styles.unitLabel}>From</Text>
          <Text style={styles.unitValue}>{fromUnit.zh} • {fromUnit.id}</Text>
        </Pressable>

        <Pressable style={styles.unitBtn} onPress={() => setShowToPicker(true)}>
          <Text style={styles.unitLabel}>To</Text>
          <Text style={styles.unitValue}>{toUnit.zh} • {toUnit.id}</Text>
        </Pressable>
      </View>

      <View style={{ marginTop: 16 }}>
        <ResultCard
          left={normalizedValueText ? `${normalizedValueText} ${fromUnit.zh}` : ''}
          right={result ? `${result} ${toUnit.id}` : ''}
        />
      </View>

      <UnitPicker
        visible={showFromPicker}
        onClose={() => setShowFromPicker(false)}
        units={units}
        value={fromUnit}
        onChange={(u) => setFromUnit(u)}
        title="选择源单位"
      />

      <UnitPicker
        visible={showToPicker}
        onClose={() => setShowToPicker(false)}
        units={units}
        value={toUnit}
        onChange={(u) => setToUnit(u)}
        title="选择目标单位"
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
