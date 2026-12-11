import type { PictureSlide } from '@/types/lesson';

export type SoilIllustrationKey = 'load' | 'soil-strength' | 'safe-foundation';

export type SoilTestSlide = PictureSlide & {
  illustrationKey: SoilIllustrationKey;
  shortLabel: string;
};

export const SOIL_TEST_SLIDES: SoilTestSlide[] = [
  {
    id: 'soil-load',
    title: 'LOAD',
    shortLabel: '1 · LOAD',
    body: 'YOUR BUILDING PUSHES DOWN ON THE SOIL, EVERY SINGLE DAY.',
    illustrationKey: 'load',
  },
  {
    id: 'soil-strength',
    title: 'SOIL STRENGTH',
    shortLabel: '2 · SOIL STRENGTH',
    body: 'THE SOIL MUST BE STRONG ENOUGH TO SUPPORT YOUR BUILDING.',
    illustrationKey: 'soil-strength',
  },
  {
    id: 'soil-foundation',
    title: 'SAFE FOUNDATION',
    shortLabel: '3 · SAFE FOUNDATION',
    body: 'A SOIL TEST HELPS ENGINEERS DECIDE THE RIGHT FOUNDATION.',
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
