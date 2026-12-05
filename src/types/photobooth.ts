export type AppStep = 'standby' | 'layout' | 'capture' | 'customize' | 'result';

export type LayoutId = 'strip-4' | 'grid-2x2' | 'polaroid-1';

export interface LayoutConfig {
  id: LayoutId;
  name: string;
  subtitle: string;
  shotCount: number;
  aspectRatio: number; // per-slot width / height
}

export type AccessoryCategory = 'glasses' | 'hat' | 'headband' | 'face';

export type AccessorySelection = Record<AccessoryCategory, string | null>;

export interface ArAccessory {
  id: string;
  name: string;
  category: AccessoryCategory;
  theme: 'cute' | 'tech';
  previewEmoji: string;
  anchor: 'eyes' | 'forehead' | 'topHead' | 'cheeks';
  widthFactor: number; // relative to eye distance
  offsetYFactor: number; // relative to eye distance (negative = up)
  /** Draws centered at (0,0) with target width `w` */
  draw: (ctx: CanvasRenderingContext2D, w: number) => void;
}

export type FilterId =
  | 'original'
  | 'korean-pastel'
  | 'warm-glow'
  | 'y2k-vintage'
  | 'bw-studio'
  | 'cyber-cool';

export interface FilterPreset {
  id: FilterId;
  name: string;
  cssFilter: string;
  swatchColor: string;
}

export interface FrameTheme {
  id: string;
  name: string;
  background: string;
  secondaryBg?: string;
  pattern?: 'none' | 'dots' | 'grid' | 'checker';
  borderColor: string;
  textColor: string;
  accentColor: string;
  badgeTextColor: string;
  previewBg: string;
}

export interface StickerDef {
  id: string;
  name: string;
  category: 'cute' | 'tech' | 'text';
  defaultWidthRatio: number; // relative to final canvas width
  draw: (ctx: CanvasRenderingContext2D, size: number) => void;
  previewSvg: string;
}

export interface PlacedSticker {
  uid: string;
  stickerId: string;
  x: number; // 0..1 normalized center X on composed strip
  y: number; // 0..1 normalized center Y on composed strip
  scale: number; // multiplier around 1
  rotation: number; // radians
}

export type OutputMode = 'local' | 'qr';
export type ImageFormat = 'png' | 'jpeg';

export interface StandBranding {
  standName: string;
  footerText: string;
  logoDataUrl: string | null;
}

export interface BoothSettings {
  outputMode: OutputMode;
  imageFormat: ImageFormat;
  cameraId: string;
  countdownSec: 3 | 5;
  soundEnabled: boolean;
  mirrorDefault: boolean;
  pin: string;
  branding: StandBranding;
}

export const LAYOUTS: LayoutConfig[] = [
  {
    id: 'strip-4',
    name: '4-Cut Strip',
    subtitle: '4 foto vertikal ala Korea',
    shotCount: 4,
    aspectRatio: 4 / 3,
  },
  {
    id: 'grid-2x2',
    name: 'Grid 2×2',
    subtitle: '4 foto kolase kotak',
    shotCount: 4,
    aspectRatio: 4 / 3,
  },
  {
    id: 'polaroid-1',
    name: 'Single Polaroid',
    subtitle: '1 foto besar klasik & cepat',
    shotCount: 1,
    aspectRatio: 1,
  },
];

export const FILTERS: FilterPreset[] = [
  {
    id: 'original',
    name: 'Original',
    cssFilter: 'none',
    swatchColor: '#F3E8FF',
  },
  {
    id: 'korean-pastel',
    name: 'Soft Korea',
    cssFilter: 'brightness(1.08) contrast(0.94) saturate(1.12) hue-rotate(-4deg)',
    swatchColor: '#FBCFE8',
  },
  {
    id: 'warm-glow',
    name: 'Warm Glow',
    cssFilter: 'brightness(1.06) contrast(1.02) sepia(0.18) saturate(1.2)',
    swatchColor: '#FDE68A',
  },
  {
    id: 'y2k-vintage',
    name: 'Y2K Film',
    cssFilter: 'contrast(1.14) saturate(0.88) sepia(0.24) brightness(0.98)',
    swatchColor: '#FED7AA',
  },
  {
    id: 'cyber-cool',
    name: 'Cyber Cool',
    cssFilter: 'contrast(1.12) saturate(1.25) hue-rotate(12deg) brightness(1.02)',
    swatchColor: '#A5F3FC',
  },
  {
    id: 'bw-studio',
    name: 'B&W Studio',
    cssFilter: 'grayscale(1) contrast(1.18) brightness(1.05)',
    swatchColor: '#D1D5DB',
  },
];
