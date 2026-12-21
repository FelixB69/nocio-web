import type { CategoryColor } from '@/lib/api/types';

interface ColorStyle {
  readonly label: string;
  /** Background or outline on white, and check mark on it: at least 3:1. */
  readonly swatch: string;
}

export const CATEGORY_COLORS: Record<CategoryColor, ColorStyle> = {
  RED: { label: 'Rouge', swatch: 'bg-red-600 text-white' },
  ORANGE: { label: 'Orange', swatch: 'bg-orange-600 text-white' },
  YELLOW: { label: 'Jaune', swatch: 'border border-yellow-700 bg-yellow-400 text-yellow-950' },
  GREEN: { label: 'Vert', swatch: 'bg-green-600 text-white' },
  TEAL: { label: 'Turquoise', swatch: 'bg-teal-600 text-white' },
  BLUE: { label: 'Bleu', swatch: 'bg-blue-600 text-white' },
  VIOLET: { label: 'Violet', swatch: 'bg-violet-600 text-white' },
  PINK: { label: 'Rose', swatch: 'bg-pink-600 text-white' },
  GRAY: { label: 'Gris', swatch: 'bg-stone-500 text-white' },
};
