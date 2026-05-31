import type { Ingredient, IngredientCategory, MeasureUnit, OvenTemp, UnitType } from './types';
import unitsData from './units.json';
import ovenData from './oven.json';
import ingredientsData from './ingredients.json';
import { normalize } from '@/src/lib/search';

const units = unitsData as MeasureUnit[];
const ovenTemps = ovenData as OvenTemp[];
const ingredients = ingredientsData as Ingredient[];

function createEmptyCategoryMap(): Record<IngredientCategory, Ingredient[]> {
  return {
    SEASONING: [],
    GRAIN_FLOUR: [],
    DRY_GOODS: [],
    VEGETABLE: [],
    SPICE: [],
    OTHER: [],
  };
}

export function unitsByType(type: UnitType): MeasureUnit[] {
  return units.filter((unit) => unit.type === type);
}

export function ovenTable(): OvenTemp[] {
  return ovenTemps;
}

export function ingredientById(id: string): Ingredient | undefined {
  return ingredients.find((ingredient) => ingredient.id === id);
}

export function ingredientsByCategory(): Record<IngredientCategory, Ingredient[]> {
  const grouped = createEmptyCategoryMap();

  for (const ingredient of ingredients) {
    grouped[ingredient.category].push(ingredient);
  }

  return grouped;
}

export function searchIngredients(query: string): Ingredient[] {
  const normalizedQuery = normalize(query);

  if (!normalizedQuery) {
    // Stage 2 只需要明确的查询行为；空查询返回空数组，避免隐式全量展示。
    return [];
  }

  return ingredients
    .map((ingredient) => {
      const searchableText = normalize(
        [
          ingredient.zh,
          ingredient.pinyin,
          ingredient.en,
          ingredient.localNames?.join(' ') ?? '',
        ].join(' '),
      );

      const prefixScore = normalize(ingredient.zh).startsWith(normalizedQuery) || normalize(ingredient.en).startsWith(normalizedQuery) ? 0 : 1;

      return {
        ingredient,
        searchableText,
        prefixScore,
      };
    })
    .filter(({ searchableText }) => searchableText.includes(normalizedQuery))
    .sort((left, right) => {
      if (left.prefixScore !== right.prefixScore) {
        return left.prefixScore - right.prefixScore;
      }

      return left.ingredient.id.localeCompare(right.ingredient.id);
    })
    .map(({ ingredient }) => ingredient);
}

if (__DEV__) {
  console.log('[repository] units:', units.length);
  console.log('[repository] ovenTable:', ovenTemps.length);
  console.log('[repository] ingredientsByCategory.SEASONING:', ingredientsByCategory().SEASONING.length);
  console.log('[repository] searchIngredients("soy"):', searchIngredients('soy').map((ingredient) => ingredient.id));
  console.log('[repository] searchIngredients("shengchou"):', searchIngredients('shengchou').map((ingredient) => ingredient.id));
}