export type RoomId =
  | 'living'
  | 'bedroom'
  | 'study'
  | 'dining'
  | 'entryway'
  | 'staircase'
  | 'hallway'
  | 'bathroom';

export type WallMoodId =
  | 'dark-charcoal'
  | 'warm-beige'
  | 'crisp-white'
  | 'industrial-concrete';

export type ClockStyle = 'minimalist' | 'acrylic-3d' | 'oversized-luxury';

export type FrameFinish = 'matte-black' | 'brushed-gold' | 'natural-oak' | 'frameless-canvas';

export interface FrameSlot {
  id: string;
  /** Left position in % of room image width */
  left: number;
  /** Top position in % of room image height */
  top: number;
  /** Width in % of room image width */
  width: number;
  /** Height in % of room image height */
  height: number;
  /** Optional CSS transform for angled walls (e.g. staircase or angled sofa) */
  transform?: string;
  /** Optional CSS transform-origin for perspective-matched frames */
  transformOrigin?: string;
  /** Optional CSS clip-path when foreground objects (e.g. lamp) overlap a frame */
  clipPath?: string;
  /** Whether this slot hosts a wall clock instead of a picture */
  isClockSlot?: boolean;
  /** Optional frame finish override */
  finishOverride?: FrameFinish;
  /** Inner mat width in px (0 for canvas wrap) */
  matPx?: number;
}

export interface MuralBounds {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface WallMaskConfig {
  /** Horizon % from top where wall meets furniture/floor (for clean wall-swap arrangements) */
  horizonPct: number;
  /** Base hex color of the photo's original wall so tinted wall blends naturally */
  baseWallHex: string;
  /** Optional clip-path polygon for diagonal walls like staircases */
  clipPath?: string;
  /** Optional radial spotlight center X/Y in % */
  spotlightX?: number;
  spotlightY?: number;
}

export interface ArrangementPreset {
  id: string;
  roomId: RoomId;
  name: string;
  subtitle: string;
  layoutTag: string;
  splitMode: 'individual' | 'split-mural' | 'clock-centerpiece';
  roomImage: string;
  imageWidth: number;
  imageHeight: number;
  defaultFrameFinish: FrameFinish;
  /** If true, paints a clean mood-synced wall over the upper wall horizon so alternate/clock layouts sit cleanly */
  useWallMask?: boolean;
  wallMask: WallMaskConfig;
  muralBounds?: MuralBounds;
  clockStyleDefault?: ClockStyle;
  slots: FrameSlot[];
}

export interface RoomDefinition {
  id: RoomId;
  name: string;
  shortName: string;
  tagline: string;
  thumbnail: string;
  defaultMood: WallMoodId;
  arrangements: ArrangementPreset[];
}

export interface ArtworkItem {
  id: string;
  title: string;
  subtitle: string;
  themeId: string;
  imageUrl: string;
  fallbackSeed: {
    palette: [string, string, string];
    accent: string;
    label: string;
    motif: 'noir' | 'neon' | 'anime' | 'cartoon' | 'sport' | 'music' | 'classic' | 'portrait';
  };
}

export type ThemeCategory =
  | 'Movies & Series'
  | 'Anime & Cartoons'
  | 'Sports & Music'
  | 'Decorative Clocks'
  | 'Curated Gallery';

export interface ThemeCollection {
  id: string;
  label: string;
  category: ThemeCategory;
  recommendedMood: WallMoodId;
  isDarkTheme: boolean;
  clockStyle?: ClockStyle;
  description: string;
  artworks: ArtworkItem[];
}

export interface VendorPartner {
  id: string;
  name: string;
  city: string;
  rating: number;
  reviewCount: number;
  turnaround: string;
  specialties: string[];
  startingPriceUsd: number;
  verified: boolean;
  badge: string;
}

export interface QuoteOrderPayload {
  mode: 'order' | 'connect';
  roomName: string;
  arrangementName: string;
  wallMoodName: string;
  frameCount: number;
  frameFinish: FrameFinish;
  hasClock: boolean;
  clockStyle?: ClockStyle;
  themeName: string;
  selectedArtworks: string[];
  hasCustomUploads: boolean;
  vendorId?: string;
}
