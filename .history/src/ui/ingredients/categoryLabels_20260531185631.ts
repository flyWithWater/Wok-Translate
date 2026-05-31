import type { IngredientCategory } from '../../data/types';

export const CATEGORY_LABELS: Record<IngredientCategory, { zh: string; en: string }> = {
  SEASONING: { zh: '调味料', en: 'Seasoning' },
  GRAIN_FLOUR: { zh: '米面', en: 'Grains & Flour' },
  DRY_GOODS: { zh: '干货', en: 'Dry Goods' },
  VEGETABLE: { zh: '蔬菜', en: 'Vegetables' },
  SPICE: { zh: '香料', en: 'Spices' },
  OTHER: { zh: '其他', en: 'Other' },
};
