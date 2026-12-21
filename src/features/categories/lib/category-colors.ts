import type { CategoryColor } from '@/lib/api/types';

interface ColorStyle {
  readonly label: string;
  /** Text on background: at least 4.5:1. */
  readonly badge: string;
  /** Background or outline on white, and check mark on it: at least 3:1. */
  readonly swatch: string;
}

export const CATEGORY_COLORS: Record<CategoryColor, ColorStyle> = {
  RED: { label: 'Rouge', badge: 'bg-red-100 text-red-900', swatch: 'bg-red-600 text-white' },
  ORANGE: {
    label: 'Orange',
    badge: 'bg-orange-100 text-orange-900',
    swatch: 'bg-orange-600 text-white',
  },
  YELLOW: {
    label: 'Jaune',
    badge: 'bg-yellow-100 text-yellow-900',
    swatch: 'border border-yellow-700 bg-yellow-400 text-yellow-950',
  },
  GREEN: { label: 'Vert', badge: 'bg-green-100 text-green-900', swatch: 'bg-green-600 text-white' },
  TEAL: {
    label: 'Turquoise',
    badge: 'bg-teal-100 text-teal-900',
    swatch: 'bg-teal-600 text-white',
  },
  BLUE: { label: 'Bleu', badge: 'bg-blue-100 text-blue-900', swatch: 'bg-blue-600 text-white' },
  VIOLET: {
    label: 'Violet',
    badge: 'bg-violet-100 text-violet-900',
    swatch: 'bg-violet-600 text-white',
  },
  PINK: { label: 'Rose', badge: 'bg-pink-100 text-pink-900', swatch: 'bg-pink-600 text-white' },
  GRAY: { label: 'Gris', badge: 'bg-stone-200 text-stone-900', swatch: 'bg-stone-500 text-white' },
};
