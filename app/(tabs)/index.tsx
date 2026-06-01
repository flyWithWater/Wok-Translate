import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import SegmentedControl from '../../src/ui/components/SegmentedControl';
import TempConvertPanel from '../../src/ui/convert/TempConvertPanel';
import UnitConvertPanel from '../../src/ui/convert/UnitConvertPanel';
import { useT } from '../../src/i18n';
import { useTheme } from '../../src/theme/useTheme';

export default function ConvertScreen() {
  const [idx, setIdx] = useState(0);
  const t = useT();
  const { colors } = useTheme();

  return (
      <SafeAreaView edges={['left', 'right', 'bottom']} style={[styles.safe, { backgroundColor: colors.bg }]}>
      <View style={styles.header}>
        <SegmentedControl
          values={[t('convert.segUnits'), t('convert.segTemp')]}
          selectedIndex={idx}
          onChange={setIdx}
        />
      </View>

      <View style={styles.body}>
        {idx === 0 ? <UnitConvertPanel /> : <TempConvertPanel />}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#fafafa' },
  header: { paddingHorizontal: 16, paddingTop: 6, paddingBottom: 10 },
  body: { flex: 1 },
});
