// Stored values are English keys; the German labels are only used for display.
export const CATEGORIES = {
  top: 'Oberteil',
  trousers: 'Hose',
  dress: 'Kleid/Rock',
  jacket: 'Jacke',
  shoes: 'Schuhe',
  jewelry: 'Schmuck',
  accessory: 'Accessoire'
} as const;

export const COLORS = {
  black: 'Schwarz',
  white: 'Weiß',
  grey: 'Grau',
  beige: 'Beige',
  brown: 'Braun',
  red: 'Rot',
  pink: 'Rosa',
  orange: 'Orange',
  yellow: 'Gelb',
  green: 'Grün',
  blue: 'Blau',
  purple: 'Lila',
  gold: 'Gold',
  silver: 'Silber',
  multi: 'Bunt'
} as const;

export const SEASONS = {
  spring: 'Frühling',
  summer: 'Sommer',
  autumn: 'Herbst',
  winter: 'Winter'
} as const;

export const OCCASIONS = {
  everyday: 'Alltag',
  work: 'Arbeit',
  goingOut: 'Ausgehen',
  sport: 'Sport'
} as const;

export type Category = keyof typeof CATEGORIES;
export type Color = keyof typeof COLORS;
export type Season = keyof typeof SEASONS;
export type Occasion = keyof typeof OCCASIONS;

export interface Item {
  id: string;
  name: string;
  category: Category;
  color: Color | '';
  seasons: Season[];
  occasions: Occasion[];
  tags: string[];
  original: Blob;
  cutout?: Blob;
  createdAt: number;
  updatedAt: number;
}

export function itemTitle(item: Pick<Item, 'name' | 'category'>): string {
  return item.name || CATEGORIES[item.category];
}
