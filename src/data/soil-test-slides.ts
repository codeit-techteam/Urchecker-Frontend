import type { PictureSlide } from '@/types/lesson';

export type SoilIllustrationKey = 'load' | 'soil-strength' | 'safe-foundation';

export type SoilTestSlide = PictureSlide & {
  illustrationKey: SoilIllustrationKey;
  shortLabel: string;
};

export const SOIL_TEST_SLIDES: SoilTestSlide[] = [
  {
    id: 'soil-load',
    title: 'Load',
    shortLabel: '1 · Load',
    body: 'Your building pushes down on the soil, every single day.',
    illustrationKey: 'load',
  },
  {
    id: 'soil-strength',
    title: 'Soil strength',
    shortLabel: '2 · Soil strength',
    body: 'The soil must be strong enough to support your building.',
    illustrationKey: 'soil-strength',
  },
  {
    id: 'soil-foundation',
    title: 'Safe foundation',
    shortLabel: '3 · Safe foundation',
    body: 'A soil test helps engineers decide the right foundation.',
    illustrationKey: 'safe-foundation',
  },
];

export const SOIL_TEST_TAKEAWAYS = [
  'Soil carries your building',
  'Weak soil means cracks',
  'A test tells the safe load',
] as const;

export const SOIL_TEST_CAPTION =
  'A soil test tells you how much weight your ground can carry.';

export const SOIL_TEST_DESCRIPTION =
  'Mr. Checker explains what a soil test checks, and why it decides your foundation.';
