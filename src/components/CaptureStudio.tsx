import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Camera,
  FlipHorizontal2,
  RotateCcw,
  Sparkles,
  SwitchCamera,
  Upload,
  CheckCircle2,
  Trash2,
  ArrowRight,
} from 'lucide-react';
import { AR_ACCESSORIES } from '../data/accessories';
import {
  AccessoryCategory,
  AccessorySelection,
  BoothSettings,
  FILTERS,
  FilterId,
  LAYOUTS,
  LayoutId,
} from '../types/photobooth';
import {
  detectFacePoses,
  FacePose,
  initFaceLandmarker,
  TrackerStatus,
} from '../utils/faceLandmarker';
import { renderVideoWithAr } from '../utils/arRenderer';
import { supportsCanvasFilter } from '../utils/canvasFilter';
import { playBeep, playShutter } from '../utils/sound';
import { FaceLandmarker } from '@mediapipe/tasks-vision';

interface CaptureStudioProps {
  layoutId: LayoutId;
  settings: BoothSettings;
  photos: (string | null)[];
  filterId: FilterId;
  onChangeFilter: (f: FilterId) => void;
  onUpdatePhotos: React.Dispatch<React.SetStateAction<(string | null)[]>>;
  onBack: () => void;
  onComplete: () => void;
}

const CATEGORY_TABS: { id: AccessoryCategory; label: string; emoji: string }[] = [
  { id: 'glasses', label: 'Kacamata', emoji: '🕶️' },
  { id: 'hat', label: 'Topi', emoji: '👑' },
  { id: 'headband', label: 'Bando', emoji: '🐰' },
  { id: 'face', label: 'Dekorasi', emoji: '🌸' },
];

export const CaptureStudio: React.FC<CaptureStudioProps> = ({
  layoutId,
  settings,
  photos,
  filterId,
  onChangeFilter,
  onUpdatePhotos,
  onBack,
  onComplete,
}) => {
  const layout = useMemo(() => LAYOUTS.find((l) => l.id === layoutId) ?? LAYOUTS[0], [layoutId]);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const landmarkerRef = useRef<FaceLandmarker | null>(null);
  const posesRef = useRef<FacePose[]>([]);
  const lastVideoTimeRef = useRef<number>(-1);

  const [cameraError, setCameraError] = useState<string | null>(null);
  const [cameraReady, setCameraReady] = useState(false);
  const [trackerStatus, setTrackerStatus] = useState<TrackerStatus>('loading');
  const [mirrored, setMirrored] = useState(settings.mirrorDefault);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');
  const [activeCameraId, setActiveCameraId] = useState<string>(settings.cameraId || '');
  const [reactiveEmoji, setReactiveEmoji] = useState(true);

  const isTouchDevice = useMemo(
    () => typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches === true,
    []
  );

  const [activeCategory, setActiveCategory] = useState<AccessoryCategory>('glasses');
  const [accessories, setAccessories] = useState<AccessorySelection>({
    glasses: null,
    hat: null,
    headband: null,
    face: null,
  });

  const [countdown, setCountdown] = useState<number | null>(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const [statusBanner, setStatusBanner] = useState<string | null>(null);
  const [flashActive, setFlashActive] = useState(false);
  const [retakeIndex, setRetakeIndex] = useState<number | null>(null);

  // Canvas dimensions matching layout slot aspect ratio
  const canvasDims = useMemo(() => {
    if (layoutId === 'polaroid-1') return { width: 760, height: 760 };
    return { width: 880, height: 660 };
  }, [layoutId]);

  const activeCssFilter = useMemo(
    () => FILTERS.find((f) => f.id === filterId)?.cssFilter ?? 'none',
    [filterId]
  );

  // Keep latest render params in ref for animation loop
  const renderStateRef = useRef({ mirrored, filterId, accessories, reactiveEmoji });
  useEffect(() => {
    renderStateRef.current = { mirrored, filterId, accessories, reactiveEmoji };
  }, [mirrored, filterId, accessories, reactiveEmoji]);

  // Keep selected camera from settings in sync if operator changes it
  useEffect(() => {
    setActiveCameraId(settings.cameraId || '');
  }, [settings.cameraId]);

  // Initialize webcam (with stale saved-camera fallback + mobile-friendly resolution)
  useEffect(() => {
    let activeStream: MediaStream | null = null;
    let cancelled = false;

    async function startCamera() {
      setCameraError(null);
      setCameraReady(false);
      try {
        if (!navigator.mediaDevices?.getUserMedia) {
          throw new Error('Browser tidak mendukung akses kamera.');
        }
        const idealWidth = isTouchDevice ? 960 : 1280;
        const idealHeight = isTouchDevice ? 540 : 720;
        const sizeConstraints: MediaTrackConstraints = {
          width: { ideal: idealWidth },
          height: { ideal: idealHeight },
        };

        let stream: MediaStream | null = null;
        if (activeCameraId) {
          try {
            stream = await navigator.mediaDevices.getUserMedia({
              video: { ...sizeConstraints, deviceId: { exact: activeCameraId } },
              audio: false,
            });
          } catch {
            // Saved deviceId is stale/unavailable on this device — fall back to facingMode below
            stream = null;
          }
        }
        if (!stream) {
          stream = await navigator.mediaDevices.getUserMedia({
            video: { ...sizeConstraints, facingMode: { ideal: facingMode } },
            audio: false,
          });
        }
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        activeStream = stream;
        if (videoRef.current) {
          lastVideoTimeRef.current = -1;
          posesRef.current = [];
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
          setCameraReady(true);
        }
      } catch (err) {
        if (!cancelled) {
          let msg = 'Gagal mengakses kamera. Pastikan izin kamera diizinkan.';
          if (err instanceof DOMException) {
            if (err.name === 'NotAllowedError' || err.name === 'SecurityError') {
              msg =
                'Izin kamera ditolak. Izinkan akses kamera di pengaturan browser, lalu muat ulang halaman.';
            } else if (err.name === 'NotFoundError' || err.name === 'OverconstrainedError') {
              msg = 'Kamera tidak ditemukan di perangkat ini.';
            } else if (err.name === 'NotReadableError') {
              msg = 'Kamera sedang digunakan aplikasi lain. Tutup aplikasi tersebut lalu coba lagi.';
            } else if (err.message) {
              msg = err.message;
            }
          } else if (err instanceof Error && err.message) {
            msg = err.message;
          }
          setCameraError(msg);
        }
      }
    }

    startCamera();
    return () => {
      cancelled = true;
      activeStream?.getTracks().forEach((t) => t.stop());
    };
  }, [activeCameraId, facingMode, isTouchDevice]);

  // Initialize FaceLandmarker
  useEffect(() => {
    let mounted = true;
    setTrackerStatus('loading');
    initFaceLandmarker().then((lm) => {
      if (!mounted) return;
      if (lm) {
        landmarkerRef.current = lm;
        setTrackerStatus('ready');
      } else {
        setTrackerStatus('unavailable');
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  // Live AR Render Loop (throttled detection, paused while tab is hidden)
  useEffect(() => {
    let rafId = 0;
    let lastDetectAt = 0;
    const detectIntervalMs = isTouchDevice ? 50 : 33;
    const loop = (now: number) => {
      rafId = requestAnimationFrame(loop);
      if (document.hidden) return;

      const video = videoRef.current;
      const canvas = canvasRef.current;
      if (video && canvas && video.readyState >= 2) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          if (
            landmarkerRef.current &&
            video.currentTime !== lastVideoTimeRef.current &&
            now - lastDetectAt >= detectIntervalMs
          ) {
            lastDetectAt = now;
            lastVideoTimeRef.current = video.currentTime;
            try {
              posesRef.current = detectFacePoses(
                landmarkerRef.current,
                video,
                performance.now(),
                posesRef.current
              );
            } catch {
              // Ignore transient frame errors
            }
          }
          renderVideoWithAr(ctx, video, canvas.width, canvas.height, {
            ...renderStateRef.current,
            poses: posesRef.current,
          });
        }
      }
    };
    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [isTouchDevice]);

  const snapCurrentFrame = useCallback((): string | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    if (settings.soundEnabled) playShutter();
    setFlashActive(true);
    setTimeout(() => setFlashActive(false), 420);
    return canvas.toDataURL('image/png');
  }, [settings.soundEnabled]);

  const runCountdownAndSnap = useCallback(
    async (targetSlotIndex: number): Promise<boolean> => {
      const secs: number = settings.countdownSec;
      for (let s = secs; s >= 1; s--) {
        setCountdown(s);
        if (settings.soundEnabled) playBeep(s === 1);
        await new Promise((r) => setTimeout(r, 920));
      }
      setCountdown(null);
      const imgData = snapCurrentFrame();
      if (!imgData) return false;
      onUpdatePhotos((prev) => {
        const next = [...prev];
        next[targetSlotIndex] = imgData;
        return next;
      });
      return true;
    },
    [onUpdatePhotos, settings.countdownSec, settings.soundEnabled, snapCurrentFrame]
  );

  const handleStartCapture = useCallback(async () => {
    if (isCapturing || !cameraReady) return;
    setIsCapturing(true);

    try {
      if (retakeIndex !== null) {
        setStatusBanner(`Mengulang foto ke-${retakeIndex + 1}...`);
        await runCountdownAndSnap(retakeIndex);
        setRetakeIndex(null);
      } else {
        // Capture all empty slots sequentially
        const missingIndices = photos
          .map((p, i) => (p === null ? i : -1))
          .filter((i) => i !== -1);
        const targets =
          missingIndices.length > 0
            ? missingIndices
            : Array.from({ length: layout.shotCount }, (_, i) => i);

        for (let i = 0; i < targets.length; i++) {
          const slotIdx = targets[i];
          setStatusBanner(`Pose ${slotIdx + 1} dari ${layout.shotCount}`);
          await runCountdownAndSnap(slotIdx);
          if (i < targets.length - 1) {
            setStatusBanner('Bagus! Siap pose berikutnya...');
            await new Promise((r) => setTimeout(r, 1100));
          }
        }
      }
    } finally {
      setCountdown(null);
      setStatusBanner(null);
      setIsCapturing(false);
    }
  }, [cameraReady, isCapturing, layout.shotCount, photos, retakeIndex, runCountdownAndSnap]);

  const handleSwitchCamera = useCallback(() => {
    if (isCapturing) return;
    const nextFacing = facingMode === 'user' ? 'environment' : 'user';
    setActiveCameraId('');
    setFacingMode(nextFacing);
    setMirrored(nextFacing === 'user' ? settings.mirrorDefault : false);
  }, [facingMode, isCapturing, settings.mirrorDefault]);

  // Spacebar shortcut to start capture
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && !isCapturing && cameraReady) {
        const tag = (e.target as HTMLElement)?.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
        e.preventDefault();
        handleStartCapture();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [cameraReady, handleStartCapture, isCapturing]);

  const handleToggleAccessory = (cat: AccessoryCategory, id: string) => {
    setAccessories((prev) => ({
      ...prev,
      [cat]: prev[cat] === id ? null : id,
    }));
  };

  const handleResetAccessories = () => {
    setAccessories({ glasses: null, hat: null, headband: null, face: null });
  };

  const handleManualUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []).slice(0, layout.shotCount);
    if (files.length === 0) return;
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result !== 'string') return;
        const resultUrl = reader.result;
        onUpdatePhotos((prev) => {
          const emptyIdx = prev.findIndex((x) => x === null);
          const next = [...prev];
          if (emptyIdx !== -1) {
            next[emptyIdx] = resultUrl;
          } else {
            next[0] = resultUrl;
          }
          return next;
        });
      };
      reader.readAsDataURL(file);
    });
    e.target.value = '';
  };

  const allCaptured = photos.every((p) => p !== null);
  const activeAccCount = Object.values(accessories).filter(Boolean).length;
  const visibleAccessories = AR_ACCESSORIES.filter((a) => a.category === activeCategory);

  return (
    <div className="mx-auto max-w-7xl px-3 py-4 sm:px-6">
      {/* Top Bar */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <button
          onClick={onBack}
          disabled={isCapturing}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-pink-200 bg-white px-4 py-2 text-xs font-bold text-[#4B3B59] shadow-sm hover:bg-pink-50 disabled:opacity-50"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Ganti Layout</span>
        </button>

        <div className="flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
              trackerStatus === 'ready'
                ? 'bg-emerald-100 text-emerald-700'
                : trackerStatus === 'loading'
                  ? 'bg-amber-100 text-amber-700'
                  : 'bg-slate-100 text-slate-600'
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                trackerStatus === 'ready'
                  ? 'bg-emerald-500 animate-pulse'
                  : trackerStatus === 'loading'
                    ? 'bg-amber-500 animate-pulse'
                    : 'bg-slate-400'
              }`}
            />
            {trackerStatus === 'ready'
              ? 'AR Face-Tracking Aktif'
              : trackerStatus === 'loading'
                ? 'Memuat AR Wajah...'
                : 'Mode Kamera Standar'}
          </span>

          <span className="rounded-full bg-pink-100 px-3 py-1 text-xs font-bold text-pink-700">
            {layout.name} ({photos.filter(Boolean).length}/{layout.shotCount})
          </span>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        {/* LEFT: Live Viewfinder + Thumbnails */}
        <div className="flex flex-col items-center lg:col-span-7">
          <div className="relative w-full overflow-hidden rounded-3xl border-4 border-pink-200 bg-slate-900 shadow-xl">
            {/* Hidden raw video element (kept rendered offscreen for iOS Safari frame drawing) */}
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              aria-hidden="true"
              style={{
                position: 'fixed',
                left: -9999,
                top: 0,
                width: 1,
                height: 1,
                opacity: 0,
                pointerEvents: 'none',
              }}
            />

            <canvas
              ref={canvasRef}
              width={canvasDims.width}
              height={canvasDims.height}
              style={
                !supportsCanvasFilter && activeCssFilter !== 'none'
                  ? { filter: activeCssFilter }
                  : undefined
              }
              className={`block w-full bg-slate-900 object-cover ${
                layoutId === 'polaroid-1' ? 'aspect-square max-h-[540px]' : 'aspect-[4/3]'
              }`}
            />

            {/* Camera Error / Loading Overlay */}
            {cameraError && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-900/90 p-6 text-center text-white">
                <Camera className="mb-3 h-12 w-12 text-pink-400" />
                <p className="font-display text-xl font-bold">Kamera Belum Terhubung</p>
                <p className="mt-1 max-w-md text-xs text-slate-300">{cameraError}</p>
                <label className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-full bg-pink-500 px-5 py-2.5 text-xs font-extrabold text-white hover:bg-pink-600">
                  <Upload className="h-4 w-4" />
                  <span>Upload Foto dari Perangkat</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleManualUpload}
                    className="hidden"
                  />
                </label>
              </div>
            )}

            {/* Status Banner */}
            {statusBanner && (
              <div className="absolute top-4 left-1/2 -translate-x-1/2 rounded-full bg-slate-950/75 px-4 py-1.5 text-xs font-extrabold text-white backdrop-blur-sm">
                {statusBanner}
              </div>
            )}

            {/* Countdown Number */}
            {countdown !== null && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-slate-950/20">
                <div
                  key={countdown}
                  className="animate-pop-in font-display text-8xl font-bold text-white drop-shadow-[0_6px_24px_rgba(236,72,153,0.9)] sm:text-9xl"
                >
                  {countdown}
                </div>
              </div>
            )}

            {/* Screen Flash */}
            {flashActive && (
              <div className="animate-flash pointer-events-none absolute inset-0 bg-white" />
            )}

            {/* Quick Switch Camera, Mirror & Upload Buttons */}
            <div className="absolute right-3 bottom-3 flex items-center gap-2">
              <button
                type="button"
                onClick={handleSwitchCamera}
                disabled={isCapturing}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-slate-950/60 px-3 py-1.5 text-xs font-bold text-white backdrop-blur-md transition hover:bg-slate-950/80 disabled:cursor-not-allowed disabled:opacity-50"
                title="Ganti Kamera Depan/Belakang"
                aria-label="Ganti kamera depan atau belakang"
              >
                <SwitchCamera className="h-3.5 w-3.5" />
                <span className="sm:hidden">Ganti</span>
                <span className="hidden sm:inline">Ganti Kamera</span>
              </button>

              <button
                type="button"
                onClick={() => setMirrored((m) => !m)}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold backdrop-blur-md transition ${
                  mirrored
                    ? 'bg-pink-500/90 text-white'
                    : 'bg-slate-950/60 text-white hover:bg-slate-950/80'
                }`}
                title="Mirror Kamera"
              >
                <FlipHorizontal2 className="h-3.5 w-3.5" />
                <span>Mirror</span>
              </button>

              <label
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-slate-950/60 px-3 py-1.5 text-xs font-bold text-white backdrop-blur-md hover:bg-slate-950/80"
                title="Upload foto dari file jika diperlukan"
              >
                <Upload className="h-3.5 w-3.5" />
                <span>Upload</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleManualUpload}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          {/* Capture Action Bar + Slot Thumbnails */}
          <div className="mt-4 flex w-full flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            {/* Slot Thumbnails (click to retake) */}
            <div className="flex items-center gap-2">
              {photos.map((photo, idx) => (
                <button
                  key={idx}
                  type="button"
                  disabled={isCapturing || !photo}
                  onClick={() => setRetakeIndex(retakeIndex === idx ? null : idx)}
                  className={`group relative h-14 w-16 cursor-pointer overflow-hidden rounded-xl border-2 bg-white transition ${
                    retakeIndex === idx
                      ? 'border-amber-500 ring-2 ring-amber-300'
                      : photo
                        ? 'border-pink-400 hover:border-pink-600'
                        : 'border-dashed border-pink-200'
                  }`}
                  title={photo ? `Klik untuk foto ulang slot ${idx + 1}` : `Slot ${idx + 1}`}
                >
                  {photo ? (
                    <>
                      <img src={photo} alt={`Shot ${idx + 1}`} className="h-full w-full object-cover" />
                      <span className="absolute inset-0 flex items-center justify-center bg-slate-950/45 text-[10px] font-bold text-white opacity-0 transition group-hover:opacity-100">
                        <RotateCcw className="h-3.5 w-3.5" />
                      </span>
                    </>
                  ) : (
                    <span className="flex h-full items-center justify-center text-xs font-bold text-pink-300">
                      #{idx + 1}
                    </span>
                  )}
                </button>
              ))}
            </div>

            {/* Main Shutter or Next Button */}
            <div className="flex items-center gap-2">
              {(!allCaptured || retakeIndex !== null) && (
                <button
                  type="button"
                  disabled={isCapturing || !cameraReady}
                  onClick={handleStartCapture}
                  className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-r from-pink-500 to-rose-500 px-6 py-3 text-sm font-extrabold text-white shadow-lg shadow-pink-300/50 transition hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-50 sm:flex-initial"
                >
                  <Camera className="h-4 w-4" />
                  <span>
                    {isCapturing
                      ? 'Sedang Memotret...'
                      : retakeIndex !== null
                        ? `Foto Ulang #${retakeIndex + 1}`
                        : photos.some(Boolean)
                          ? 'Lanjutkan Jepret'
                          : `Mulai Jepret (${layout.shotCount}×)`}
                  </span>
                </button>
              )}

              {allCaptured && retakeIndex === null && (
                <>
                  <button
                    type="button"
                    disabled={isCapturing}
                    onClick={() => onUpdatePhotos(Array(layout.shotCount).fill(null))}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-pink-200 bg-white px-4 py-3 text-xs font-bold text-[#5E4D6B] hover:bg-pink-50"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Ulang Semua</span>
                  </button>
                  <button
                    type="button"
                    onClick={onComplete}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 px-6 py-3 text-sm font-extrabold text-white shadow-lg shadow-emerald-200 transition hover:scale-[1.03]"
                  >
                    <span>Lanjut Hias Foto</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </>
              )}
            </div>
          </div>
          <p className="mt-1.5 self-start text-[11px] text-[#7A6888]">
            {isTouchDevice ? (
              <>
                Tips: Ketuk tombol jepret untuk memotret, atau ketuk thumbnail foto untuk mengulang
                slot tertentu.
              </>
            ) : (
              <>
                Tips: Bisa tekan tombol <strong>Spasi</strong> untuk memotret, atau klik thumbnail
                foto untuk mengulang slot tertentu.
              </>
            )}
          </p>
        </div>

        {/* RIGHT: AR Accessories (Mix & Match) + Live Filters */}
        <div className="flex flex-col gap-4 lg:col-span-5">
          {/* AR Accessories Box */}
          <div className="rounded-3xl border border-pink-200 bg-white p-4 shadow-md">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-pink-500" />
                <h3 className="font-display text-lg font-bold text-[#2D2235]">
                  Aksesori AR (Mix &amp; Match)
                </h3>
              </div>
              {activeAccCount > 0 && (
                <button
                  type="button"
                  onClick={handleResetAccessories}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-rose-50 px-2.5 py-1 text-[11px] font-bold text-rose-600 hover:bg-rose-100"
                >
                  <Trash2 className="h-3 w-3" />
                  <span>Lepas ({activeAccCount})</span>
                </button>
              )}
            </div>

            {/* Reactive Emoji Toggle */}
            <button
              type="button"
              role="switch"
              aria-checked={reactiveEmoji}
              onClick={() => setReactiveEmoji((v) => !v)}
              className={`mb-3 flex w-full cursor-pointer items-center justify-between rounded-2xl border px-3 py-2 text-left transition ${
                reactiveEmoji
                  ? 'border-pink-200 bg-pink-50/70'
                  : 'border-slate-200 bg-slate-50/60 hover:border-pink-200'
              }`}
            >
              <span className="flex items-center gap-2">
                <span className="text-lg" aria-hidden="true">
                  😊
                </span>
                <span>
                  <span className="block text-xs font-bold text-[#2D2235]">Emoji Reaktif</span>
                  <span className="block text-[10px] text-[#7A6888]">
                    Ikut senyum, mulut buka &amp; kedip
                  </span>
                </span>
              </span>
              <span
                className={`relative h-5 w-9 shrink-0 rounded-full transition ${
                  reactiveEmoji ? 'bg-pink-500' : 'bg-slate-300'
                }`}
              >
                <span
                  className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all ${
                    reactiveEmoji ? 'left-[18px]' : 'left-0.5'
                  }`}
                />
              </span>
            </button>

            {/* Category Tabs */}
            <div className="mb-3 grid grid-cols-4 gap-1.5 rounded-2xl bg-pink-50 p-1">
              {CATEGORY_TABS.map((tab) => {
                const hasSelection = accessories[tab.id] !== null;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveCategory(tab.id)}
                    className={`relative flex cursor-pointer flex-col items-center rounded-xl py-2 text-[11px] font-bold transition ${
                      activeCategory === tab.id
                        ? 'bg-white text-pink-600 shadow-sm'
                        : 'text-[#6B5A78] hover:text-pink-600'
                    }`}
                  >
                    <span className="text-base">{tab.emoji}</span>
                    <span>{tab.label}</span>
                    {hasSelection && (
                      <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-pink-500" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Accessories Grid */}
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {visibleAccessories.map((acc) => {
                const isActive = accessories[acc.category] === acc.id;
                return (
                  <button
                    key={acc.id}
                    type="button"
                    onClick={() => handleToggleAccessory(acc.category, acc.id)}
                    className={`relative flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 p-3 text-center transition ${
                      isActive
                        ? 'border-pink-500 bg-pink-50/80 shadow-sm'
                        : 'border-slate-100 bg-slate-50/60 hover:border-pink-200 hover:bg-pink-50/30'
                    }`}
                  >
                    {isActive && (
                      <CheckCircle2 className="absolute top-1.5 right-1.5 h-4 w-4 text-pink-500" />
                    )}
                    <span className="text-2xl">{acc.previewEmoji}</span>
                    <span className="mt-1 text-xs font-bold text-[#2D2235]">{acc.name}</span>
                    <span
                      className={`mt-0.5 rounded-full px-1.5 py-0.5 text-[9px] font-extrabold uppercase ${
                        acc.theme === 'tech'
                          ? 'bg-cyan-100 text-cyan-700'
                          : 'bg-pink-100 text-pink-600'
                      }`}
                    >
                      {acc.theme === 'tech' ? 'Tech' : 'Cute'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Live Color Filters */}
          <div className="rounded-3xl border border-pink-200 bg-white p-4 shadow-md">
            <h3 className="mb-3 font-display text-base font-bold text-[#2D2235]">
              Filter Warna Kamera
            </h3>
            <div className="grid grid-cols-3 gap-2">
              {FILTERS.map((f) => {
                const active = filterId === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => onChangeFilter(f.id)}
                    className={`flex cursor-pointer items-center gap-2 rounded-xl border-2 px-2.5 py-2 text-left text-xs font-bold transition ${
                      active
                        ? 'border-pink-500 bg-pink-50 text-pink-700'
                        : 'border-slate-100 bg-slate-50/60 text-[#4B3B59] hover:border-pink-200'
                    }`}
                  >
                    <span
                      className="h-4 w-4 shrink-0 rounded-full border border-black/10"
                      style={{ backgroundColor: f.swatchColor }}
                    />
                    <span className="truncate">{f.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
