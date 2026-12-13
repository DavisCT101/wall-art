import { WallMoodId } from '../types/gallery';

export interface WallMoodConfig {
  id: WallMoodId;
  name: string;
  shortName: string;
  description: string;
  swatchHex: string;
  swatchSecondaryHex: string;
  isDark: boolean;
  /** CSS filter applied to the room photo so lighting & furniture tones sync naturally */
  roomImageFilter: string;
  /** Wall-zone overlay gradient (tinted over the upper wall area above furniture) */
  wallTintGradient: string;
  /** CSS blend mode for the wall tint overlay */
  wallBlendMode: 'multiply' | 'soft-light' | 'overlay' | 'normal';
  /** Opacity of the wall tint */
  wallTintOpacity: number;
  /** Ambient hero backdrop surrounding the room stage */
  heroBackdrop: string;
  /** Dramatic room vignette + ceiling spotlight gradient */
  lightingOverlay: string;
  /** Subtle texture overlay (e.g. concrete grain / industrial brick) */
  textureType: 'plaster' | 'warm-linen' | 'gallery-smooth' | 'concrete-brick';
}

export const WALL_MOODS: Record<WallMoodId, WallMoodConfig> = {
  'dark-charcoal': {
    id: 'dark-charcoal',
    name: 'Dark & Moody Charcoal',
    shortName: 'Moody Charcoal',
    description: 'Deep obsidian walls, dramatic gallery spotlights, and rich shadow depth.',
    swatchHex: '#1c1f24',
    swatchSecondaryHex: '#2f343d',
    isDark: true,
    roomImageFilter: 'brightness(0.76) contrast(1.16) saturate(0.88)',
    wallTintGradient:
      'linear-gradient(180deg, rgba(16, 19, 24, 0.88) 0%, rgba(28, 32, 40, 0.72) 55%, rgba(18, 20, 26, 0.35) 100%)',
    wallBlendMode: 'multiply',
    wallTintOpacity: 0.85,
    heroBackdrop:
      'radial-gradient(ellipse at 50% 35%, #232730 0%, #14171c 58%, #0b0d10 100%)',
    lightingOverlay:
      'radial-gradient(ellipse 68% 48% at 50% 24%, rgba(255, 224, 178, 0.14) 0%, rgba(12, 14, 18, 0.62) 78%)',
    textureType: 'plaster',
  },
  'warm-beige': {
    id: 'warm-beige',
    name: 'Warm Beige / Minimalist',
    shortName: 'Warm Beige',
    description: 'Soft sunlit limestone warmth with gentle organic shadows.',
    swatchHex: '#dfd3c3',
    swatchSecondaryHex: '#c7b59e',
    isDark: false,
    roomImageFilter: 'brightness(1.02) contrast(1.01) saturate(1.04) sepia(0.08)',
    wallTintGradient:
      'linear-gradient(180deg, rgba(235, 221, 201, 0.45) 0%, rgba(214, 196, 171, 0.25) 60%, rgba(190, 170, 142, 0.08) 100%)',
    wallBlendMode: 'soft-light',
    wallTintOpacity: 0.7,
    heroBackdrop:
      'radial-gradient(ellipse at 50% 35%, #3a332b 0%, #241f1a 60%, #15120f 100%)',
    lightingOverlay:
      'radial-gradient(ellipse 75% 55% at 50% 20%, rgba(255, 244, 224, 0.16) 0%, rgba(35, 28, 20, 0.18) 85%)',
    textureType: 'warm-linen',
  },
  'crisp-white': {
    id: 'crisp-white',
    name: 'Crisp Gallery White',
    shortName: 'Gallery White',
    description: 'Museum-grade daylight plaster that lets vibrant color pop.',
    swatchHex: '#f5f5f3',
    swatchSecondaryHex: '#e2e4e8',
    isDark: false,
    roomImageFilter: 'brightness(1.07) contrast(1.03) saturate(1.02)',
    wallTintGradient:
      'linear-gradient(180deg, rgba(255, 255, 255, 0.38) 0%, rgba(244, 246, 250, 0.22) 60%, rgba(230, 234, 240, 0.05) 100%)',
    wallBlendMode: 'soft-light',
    wallTintOpacity: 0.65,
    heroBackdrop:
      'radial-gradient(ellipse at 50% 35%, #2b3038 0%, #1b1e24 62%, #111317 100%)',
    lightingOverlay:
      'radial-gradient(ellipse 80% 58% at 50% 18%, rgba(255, 255, 255, 0.14) 0%, rgba(18, 20, 24, 0.15) 88%)',
    textureType: 'gallery-smooth',
  },
  'industrial-concrete': {
    id: 'industrial-concrete',
    name: 'Industrial Brick / Concrete',
    shortName: 'Industrial Loft',
    description: 'Architectural raw concrete texture with cool loft ambiance.',
    swatchHex: '#6c7075',
    swatchSecondaryHex: '#4b4f54',
    isDark: true,
    roomImageFilter: 'brightness(0.88) contrast(1.12) saturate(0.78)',
    wallTintGradient:
      'linear-gradient(180deg, rgba(84, 88, 94, 0.72) 0%, rgba(62, 65, 70, 0.52) 55%, rgba(36, 38, 42, 0.25) 100%)',
    wallBlendMode: 'multiply',
    wallTintOpacity: 0.78,
    heroBackdrop:
      'radial-gradient(ellipse at 50% 35%, #27292e 0%, #181a1e 60%, #0e0f12 100%)',
    lightingOverlay:
      'radial-gradient(ellipse 68% 50% at 50% 25%, rgba(215, 226, 240, 0.12) 0%, rgba(14, 15, 18, 0.45) 85%)',
    textureType: 'concrete-brick',
  },
};

export const WALL_MOOD_LIST: WallMoodConfig[] = [
  WALL_MOODS['dark-charcoal'],
  WALL_MOODS['warm-beige'],
  WALL_MOODS['crisp-white'],
  WALL_MOODS['industrial-concrete'],
];
