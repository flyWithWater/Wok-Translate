import React, { useMemo, useState } from 'react';
import { SectionList, StyleSheet, View, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

import { ingredientsByCategory, searchIngredients } from '../../src/data/repository';
import type { Ingredient, IngredientCategory } from '../../src/data/types';
import SearchBar from '../../src/ui/components/SearchBar';
import IngredientRow from '../../src/ui/components/IngredientRow';
import CategorySection from '../../src/ui/ingredients/CategorySection';
import { CATEGORY_LABELS } from '../../src/ui/ingredients/categoryLabels';
import { useT } from '../../src/i18n';
import { useTheme } from '../../src/theme/useTheme';

type IngredientSection = {
  key: string;
  title: { zh: string; en: string } | null;
  data: Ingredient[];
};

const CATEGORY_ORDER: IngredientCategory[] = ['SEASONING', 'GRAIN_FLOUR', 'DRY_GOODS', 'VEGETABLE', 'SPICE', 'OTHER'];

export default function IngredientsTab() {
  const router = useRouter();
  const [query, setQuery] = useState('');

  const sections = useMemo<IngredientSection[]>(() => {
    const trimmed = query.trim();

    if (trimmed) {
      return [{ key: 'search', title: null, data: searchIngredients(trimmed) }];
    }

    const grouped = ingredientsByCategory();

    return CATEGORY_ORDER.map((category) => ({
      key: category,
      title: CATEGORY_LABELS[category],
      data: grouped[category],
    })).filter((section) => section.data.length > 0);
  }, [query]);

  const isSearching = query.trim().length > 0;
  const t = useT();
  const { colors } = useTheme();

  return (
      <SafeAreaView edges={['left', 'right', 'bottom']} style={[styles.safe, { backgroundColor: colors.bg }] }>
      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <IngredientRow
            ingredient={item}
            onPress={(id) => router.push({ pathname: '/ingredient/[id]', params: { id } })}
          />
        )}
        renderSectionHeader={({ section }) => {
          if (!section.title) {
            return null;
          }

          return <CategorySection zh={section.title.zh} en={section.title.en} />;
        }}
        ListHeaderComponent={<SearchBar value={query} onChange={setQuery} placeholder={t('ingredients.searchPlaceholder')} />}
        ListHeaderComponentStyle={styles.searchHeader}
        ListEmptyComponent={
          isSearching ? (
            <View style={styles.emptyState}>
              <Text style={[styles.emptyText, { color: colors.textMuted }]}>{t('ingredients.noResult')}</Text>
            </View>
          ) : null
        }
        stickySectionHeadersEnabled={false}
        contentContainerStyle={styles.content}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#fafafa',
  },
  content: {
    padding: 16,
    paddingBottom: 24,
  },
  searchHeader: {
    marginBottom: 12,
  },
  emptyState: {
    paddingVertical: 32,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: '#777',
  },
});