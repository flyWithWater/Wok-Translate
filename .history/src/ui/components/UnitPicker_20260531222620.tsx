import React from 'react';
import { Modal, View, Text, Pressable, FlatList, StyleSheet } from 'react-native';
import type { MeasureUnit } from '../../data/types';
import { useTheme } from '../../theme/useTheme';
import { useT } from '../../i18n';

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
  const { colors } = useTheme();
  const t = useT();
  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={[styles.backdrop, { backgroundColor: 'rgba(0,0,0,0.3)' }]}>
        <View style={[styles.sheet, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.title, { color: colors.text }]}>{title ?? t('unitPicker.title')}</Text>
          <FlatList
            data={units}
            keyExtractor={(i) => i.id}
            renderItem={({ item }) => (
              <Pressable
                style={[styles.row, { borderBottomColor: colors.border }]}
                onPress={() => {
                  onChange(item);
                  onClose();
                }}
              >
                <View style={{ flex: 1 }}>
                  <Text style={[styles.unitText, { color: colors.text }]}>{item.zh} • {item.en}</Text>
                  {item.system && (
                    <Text style={[styles.systemText, { color: colors.textMuted }]}>({extractParen(item.en) ?? item.system})</Text>
                  )}
                </View>
                {value?.id === item.id ? <Text style={[styles.check, { color: colors.primary }]}>✓</Text> : null}
              </Pressable>
            )}
          />
          <Pressable onPress={onClose} style={styles.close}><Text style={[styles.closeText, { color: colors.accent }]}>{t('unitPicker.close')}</Text></Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.3)' },
  sheet: { padding: 12, maxHeight: '60%', borderTopLeftRadius: 12, borderTopRightRadius: 12, borderWidth: StyleSheet.hairlineWidth },
  title: { fontSize: 16, fontWeight: '600', marginBottom: 8 },
  row: { paddingVertical: 12, flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1 },
  unitText: { fontSize: 16 },
  systemText: { fontSize: 12, marginTop: 2 },
  check: { fontSize: 18, paddingHorizontal: 8 },
  close: { marginTop: 8, alignItems: 'center', padding: 10 },
  closeText: {},
});
