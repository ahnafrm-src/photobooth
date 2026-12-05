import { BoothSettings } from '../types/photobooth';

const STORAGE_KEY = 'snappop_expo_booth_settings_v1';

export const DEFAULT_SETTINGS: BoothSettings = {
  outputMode: 'local',
  imageFormat: 'png',
  cameraId: '',
  countdownSec: 3,
  soundEnabled: true,
  mirrorDefault: true,
  pin: '1234',
  branding: {
    standName: 'TECH EXPO BOOTH',
    footerText: 'Terima kasih sudah mampir!',
    logoDataUrl: null,
  },
};

export function loadSettings(): BoothSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<BoothSettings>;
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      branding: {
        ...DEFAULT_SETTINGS.branding,
        ...(parsed.branding || {}),
      },
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: BoothSettings): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore quota errors if logo is very large
  }
}
