import React from 'react';
import { Modal, View, Text, Pressable, FlatList, StyleSheet } from 'react-native';
import type { MeasureUnit } from '../../src/data/types';

type Props = {
  visible: boolean;
  onClose: () => void;
  units: MeasureUnit[];
  value?: MeasureUnit | null;
  onChange: (u: MeasureUnit) => void;
  title?: string;
};

function extractParen(s: string) {
  const m = s.match(/\(([^)]+)\)/);
  return m ? m[1] : undefined;
}

export default function UnitPicker({ visible, onClose, units, value, onChange, title }: Props) {
  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <Text style={styles.title}>{title ?? '选择单位'}</Text>
          <FlatList
            data={units}
            keyExtractor={(i) => i.id}
            renderItem={({ item }) => (
              <Pressable
                style={styles.row}
                onPress={() => {
                  onChange(item);
                  onClose();
                }}
              >
                <View style={{ flex: 1 }}>
                  <Text style={styles.unitText}>{item.zh} • {item.en}</Text>
                  {item.system && (
                    <Text style={styles.systemText}>({extractParen(item.en) ?? item.system})</Text>
                  )}
                </View>
                {value?.id === item.id ? <Text style={styles.check}>✓</Text> : null}
              </Pressable>
            )}
          />
          <Pressable onPress={onClose} style={styles.close}><Text style={styles.closeText}>关闭</Text></Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.3)' },
  sheet: { backgroundColor: '#fff', padding: 12, maxHeight: '60%', borderTopLeftRadius: 12, borderTopRightRadius: 12 },
  title: { fontSize: 16, fontWeight: '600', marginBottom: 8 },
  row: { paddingVertical: 12, flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: '#eee' },
  unitText: { fontSize: 16 },
  systemText: { fontSize: 12, color: '#666', marginTop: 2 },
  check: { fontSize: 18, color: '#e07a3c', paddingHorizontal: 8 },
  close: { marginTop: 8, alignItems: 'center', padding: 10 },
  closeText: { color: '#1f6feb' },
});
