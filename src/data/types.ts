export type UnitType = 'WEIGHT' | 'VOLUME';

export type IngredientCategory =
  | 'SEASONING'
  | 'GRAIN_FLOUR'
  | 'DRY_GOODS'
  | 'VEGETABLE'
  | 'SPICE'
  | 'OTHER';

export interface MeasureUnit {
  id: string;
  zh: string;
  en: string;
  type: UnitType;
  toBase: number;
  system?: 'metric' | 'us' | 'au' | 'cn';
}

export interface OvenTemp {
  gasMark: string;
  celsius: number;
  fahrenheit: number;
  descZh: string;
  descEn: string;
}

export interface Ingredient {
  id: string;
  zh: string;
  pinyin: string;
  en: string;
  category: IngredientCategory;
  localNames?: string[];
  whereToFind: string;
  substitute?: string | null;
  note?: string | null;
  regions?: string[];
}