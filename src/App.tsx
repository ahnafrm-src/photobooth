import { useCallback, useState } from 'react';
import { Camera, Maximize2, Minimize2, Settings, QrCode, Download } from 'lucide-react';
import { CaptureStudio } from './components/CaptureStudio';
import { CustomizeStudio } from './components/CustomizeStudio';
import { LayoutSelector } from './components/LayoutSelector';
import { ResultShareScreen } from './components/ResultShareScreen';
import { SettingsModal } from './components/SettingsModal';
import { StandbyScreen } from './components/StandbyScreen';
import {
  AppStep,
  BoothSettings,
  FilterId,
  LAYOUTS,
  LayoutId,
  PlacedSticker,
} from './types/photobooth';
import { loadSettings, saveSettings } from './utils/settingsStorage';
import { ComposedResult, composePhotoStrip } from './utils/stripComposer';

export function App() {
  const [settings, setSettings] = useState<BoothSettings>(() => loadSettings());
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const [step, setStep] = useState<AppStep>('standby');
  const [layoutId, setLayoutId] = useState<LayoutId>('strip-4');
  const [photos, setPhotos] = useState<(string | null)[]>([null, null, null, null]);
  const [frameId, setFrameId] = useState<string>('cream-pastel');
  const [filterId, setFilterId] = useState<FilterId>('korean-pastel');
  const [stickers, setStickers] = useState<PlacedSticker[]>([]);
  const [customCaption, setCustomCaption] = useState('');
  const [composed, setComposed] = useState<ComposedResult | null>(null);

  const handleSaveSettings = (next: BoothSettings) => {
    setSettings(next);
    saveSettings(next);
  };

  const handleToggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement
        .requestFullscreen()
        .then(() => setIsFullscreen(true))
        .catch(() => {});
    } else {
      document
        .exitFullscreen()
        .then(() => setIsFullscreen(false))
        .catch(() => {});
    }
  };

  const handleSelectLayout = (id: LayoutId) => {
    const cfg = LAYOUTS.find((l) => l.id === id) ?? LAYOUTS[0];
    setLayoutId(id);
    setPhotos(Array(cfg.shotCount).fill(null));
    setStickers([]);
    setCustomCaption('');
    setStep('capture');
  };

  const handleExport = async () => {
    const validPhotos = photos.filter((p): p is string => Boolean(p));
    if (validPhotos.length === 0) return;
    const result = await composePhotoStrip({
      layoutId,
      photos: validPhotos,
      frameId,
      filterId,
      stickers,
      customCaption,
      branding: settings.branding,
      format: settings.imageFormat,
    });
    setComposed(result);
    setStep('result');
  };

  const handleFinishSession = useCallback(() => {
    setPhotos(Array(4).fill(null));
    setStickers([]);
    setCustomCaption('');
    setComposed(null);
    setFilterId('korean-pastel');
    setStep('standby');
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FFF8FA] via-[#FFFDF9] to-[#F3F8FF] text-[#2D2235]">
      {/* Slim Header */}
      <header className="sticky top-0 z-30 border-b border-pink-100 bg-white/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <button
            type="button"
            onClick={handleFinishSession}
            className="flex cursor-pointer items-center gap-2.5 text-left"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-pink-500 to-fuchsia-500 text-white shadow-sm">
              <Camera className="h-5 w-5" />
            </span>
            <div>
              <div className="font-display text-lg leading-none font-bold text-[#2D2235]">
                SnapPop!
              </div>
              <div className="text-[11px] font-semibold text-pink-500">
                {settings.branding.standName || 'Expo Photobooth'}
              </div>
            </div>
          </button>

          <div className="flex items-center gap-2">
            {/* Active Mode Badge */}
            <span
              className={`hidden items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold sm:inline-flex ${
                settings.outputMode === 'qr'
                  ? 'bg-cyan-50 text-cyan-700 border border-cyan-200'
                  : 'bg-pink-50 text-pink-700 border border-pink-200'
              }`}
            >
              {settings.outputMode === 'qr' ? (
                <>
                  <QrCode className="h-3.5 w-3.5" />
                  <span>Mode: Scan QR</span>
                </>
              ) : (
                <>
                  <Download className="h-3.5 w-3.5" />
                  <span>Mode: Simpan Lokal</span>
                </>
              )}
            </span>

            <button
              type="button"
              onClick={handleToggleFullscreen}
              className="cursor-pointer rounded-full border border-pink-100 bg-white p-2 text-[#5E4D6B] shadow-sm transition hover:bg-pink-50"
              title="Toggle Layar Penuh"
            >
              {isFullscreen ? (
                <Minimize2 className="h-4 w-4" />
              ) : (
                <Maximize2 className="h-4 w-4" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-pink-200 bg-white px-3.5 py-2 text-xs font-bold text-[#4B3B59] shadow-sm transition hover:bg-pink-50"
              title="Pengaturan Operator (PIN)"
            >
              <Settings className="h-4 w-4 text-pink-500" />
              <span className="hidden sm:inline">Pengaturan</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main>
        {step === 'standby' && (
          <StandbyScreen
            settings={settings}
            onStart={() => setStep('layout')}
            onToggleFullscreen={handleToggleFullscreen}
          />
        )}

        {step === 'layout' && (
          <LayoutSelector
            selectedLayout={layoutId}
            onSelect={handleSelectLayout}
            onBack={() => setStep('standby')}
          />
        )}

        {step === 'capture' && (
          <CaptureStudio
            layoutId={layoutId}
            settings={settings}
            photos={photos}
            filterId={filterId}
            onChangeFilter={setFilterId}
            onUpdatePhotos={setPhotos}
            onBack={() => setStep('layout')}
            onComplete={() => setStep('customize')}
          />
        )}

        {step === 'customize' && (
          <CustomizeStudio
            layoutId={layoutId}
            photos={photos.filter((p): p is string => Boolean(p))}
            settings={settings}
            frameId={frameId}
            filterId={filterId}
            stickers={stickers}
            customCaption={customCaption}
            onChangeFrame={setFrameId}
            onChangeFilter={setFilterId}
            onChangeStickers={setStickers}
            onChangeCaption={setCustomCaption}
            onBack={() => setStep('capture')}
            onExport={handleExport}
          />
        )}

        {step === 'result' && composed && (
          <ResultShareScreen
            composed={composed}
            settings={settings}
            onBackToEdit={() => setStep('customize')}
            onFinishSession={handleFinishSession}
          />
        )}
      </main>

      <SettingsModal
        isOpen={settingsOpen}
        settings={settings}
        onSave={handleSaveSettings}
        onClose={() => setSettingsOpen(false)}
      />
    </div>
  );
}

export default App;
