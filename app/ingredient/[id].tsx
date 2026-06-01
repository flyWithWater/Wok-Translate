import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';

import { ingredientById } from '../../src/data/repository';
import InfoCard from '../../src/ui/components/InfoCard';
import { useT } from '../../src/i18n';
import { useTheme } from '../../src/theme/useTheme';

export default function IngredientDetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string | string[] }>();
  const id = Array.isArray(params.id) ? params.id[0] : params.id;
  const ingredient = id ? ingredientById(id) : undefined;
  const t = useT();
  const { colors } = useTheme();

  if (!ingredient) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg }]}>
        <View style={styles.notFound}>
          <Text style={[styles.notFoundTitle, { color: colors.text }]}>未找到 / Not found</Text>
          <Pressable
            onPress={() => router.replace('/(tabs)/ingredients')}
            android_ripple={{ color: colors.border }}
            style={({ pressed }) => [styles.backButton, { backgroundColor: colors.primary }, pressed && styles.backButtonPressed]}
          >
            <Text style={[styles.backButtonText, { color: colors.primaryOn }]}>{'← '}{t('ingredients.back')}</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const hasSubstitute = Boolean(ingredient.substitute && ingredient.substitute.trim());
  const hasNote = Boolean(ingredient.note && ingredient.note.trim());
  const hasLocalNames = Boolean(ingredient.localNames && ingredient.localNames.length > 0);

  return (
      <SafeAreaView edges={['left', 'right', 'bottom']} style={[styles.safe, { backgroundColor: colors.bg }] }>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.headerBlock}>
          <Text style={[styles.summary, { color: colors.textMuted }]}>{ingredient.zh} / {ingredient.pinyin} / {ingredient.en}</Text>
          <Text style={[styles.zh, { color: colors.text }]}>{ingredient.zh}</Text>
          <Text style={[styles.pinyin, { color: colors.textMuted }]}>{ingredient.pinyin}</Text>
          <Text style={[styles.en, { color: colors.primary }]}>{ingredient.en}</Text>

          <View style={styles.regionRow}>
            {(ingredient.regions ?? []).map((region) => (
              <View key={region} style={[styles.regionChip, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                <Text style={[styles.regionChipText, { color: colors.textMuted }]}>{region}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.cards}>
          {Boolean(ingredient.whereToFind && ingredient.whereToFind.trim()) ? (
            <InfoCard title={t('ingredients.fields.whereToFind')} titleEn="Where to find" icon="🛒">
              <Text style={[styles.cardText, { color: colors.text }]}>{ingredient.whereToFind}</Text>
            </InfoCard>
          ) : null}

          {hasSubstitute ? (
            <InfoCard title={t('ingredients.fields.substitute')} titleEn="Substitute" icon="↔️">
              <Text style={[styles.cardText, { color: colors.text }]}>{ingredient.substitute}</Text>
            </InfoCard>
          ) : null}

          {hasNote ? (
            <InfoCard title={t('ingredients.fields.note')} titleEn="Tip" icon="💡">
              <Text style={[styles.cardText, { color: colors.text }]}>{ingredient.note}</Text>
            </InfoCard>
          ) : null}

          {hasLocalNames ? (
            <InfoCard title={t('ingredients.fields.otherNames')} titleEn="Other names" icon="🏷️">
              <Text style={[styles.cardText, { color: colors.text }]}>{ingredient.localNames?.join(' · ')}</Text>
            </InfoCard>
          ) : null}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  content: {
    padding: 16,
    paddingBottom: 28,
    gap: 16,
  },
  headerBlock: {
    gap: 6,
  },
  summary: {
    fontSize: 13,
  },
  zh: {
    fontSize: 32,
    lineHeight: 38,
    fontWeight: '700',
  },
  pinyin: {
    fontSize: 17,
    lineHeight: 24,
  },
  en: {
    fontSize: 20,
    lineHeight: 28,
    fontWeight: '700',
  },
  regionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 8,
  },
  regionChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  regionChipText: {
    fontSize: 12,
    fontWeight: '600',
  },
  cards: {
    gap: 12,
  },
  cardText: {
    fontSize: 15,
    lineHeight: 23,
  },
  notFound: {
    flex: 1,
    padding: 16,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
  },
  notFoundTitle: {
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
  },
  backButton: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backButtonPressed: {
    opacity: 0.86,
  },
  backButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
});