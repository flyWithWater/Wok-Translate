import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import SegmentedControl from '../../src/ui/components/SegmentedControl';
import UnitConvertPanel from '../../src/ui/convert/UnitConvertPanel';
import TempConvertPanel from '../../src/ui/convert/TempConvertPanel';

export default function ConvertScreen() {
  const [idx, setIdx] = useState(0);

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <SegmentedControl values={['单位', '温度 & 火候']} selectedIndex={idx} onChange={setIdx} />
      </View>

      <View style={styles.body}>
        {idx === 0 ? <UnitConvertPanel /> : <TempConvertPanel />}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#fafafa' },
  header: { padding: 16 },
  body: { flex: 1 },
});
