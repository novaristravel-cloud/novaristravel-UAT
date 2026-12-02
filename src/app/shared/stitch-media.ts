/**
 * Asset map for Stitch project 3923315364760889303 (Novaris).
 * Export screens from [Google Stitch](https://stitch.google.com/preview/3923315364760889303)
 * into `public/assets/stitch/` and set `useLocalStitchAssets: true` in environment.
 */
import { environment } from '../../environments/environment';

function stitchPath(file: string, remoteFallback: string): string {
  if (environment.useLocalStitchAssets) {
    return `${environment.stitchAssetBase}/${file}`;
  }
  return remoteFallback;
}

export const STITCH_MEDIA = {
  hero: '/assets/hero-banner.png',
  categories: {
    honeymoon: stitchPath(
      'category-honeymoon.jpg',
      'https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=900&q=80',
    ),
    family: stitchPath(
      'category-family.jpg',
      'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=900&q=80',
    ),
    wellness: stitchPath(
      'category-wellness.jpg',
      'https://images.unsplash.com/photo-1483728642383-2c7e0e3e1c0b?auto=format&fit=crop&w=900&q=80',
    ),
    wildlife: stitchPath(
      'category-wildlife.jpg',
      'https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=900&q=80',
    ),
    culture: stitchPath(
      'category-culture.jpg',
      'https://images.unsplash.com/photo-1523906834658-6e24ef2386f9?auto=format&fit=crop&w=900&q=80',
    ),
    iconic: stitchPath(
      'category-iconic.jpg',
      'https://images.unsplash.com/photo-1499856871958-5b9627545d1a?auto=format&fit=crop&w=900&q=80',
    ),
  },
} as const;