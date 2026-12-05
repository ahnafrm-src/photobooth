import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Palette,
  RotateCcw,
  RotateCw,
  Sparkles,
  Sticker,
  Trash2,
  Type,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { FRAME_THEMES } from '../data/frames';
import { STICKERS } from '../data/stickers';
import {
  BoothSettings,
  FILTERS,
  FilterId,
  LayoutId,
  PlacedSticker,
} from '../types/photobooth';
import { composePhotoStrip, getLayoutDimensions } from '../utils/stripComposer';

interface CustomizeStudioProps {
  layoutId: LayoutId;
  photos: string[];
  settings: BoothSettings;
  frameId: string;
  filterId: FilterId;
  stickers: PlacedSticker[];
  customCaption: string;
  onChangeFrame: (id: string) => void;
  onChangeFilter: (id: FilterId) => void;
  onChangeStickers: React.Dispatch<React.SetStateAction<PlacedSticker[]>>;
  onChangeCaption: (val: string) => void;
  onBack: () => void;
  onExport: () => void;
}

export const CustomizeStudio: React.FC<CustomizeStudioProps> = ({
  layoutId,
  photos,
  settings,
  frameId,
  filterId,
  stickers,
  customCaption,
  onChangeFrame,
  onChangeFilter,
  onChangeStickers,
  onChangeCaption,
  onBack,
  onExport,
}) => {
  const [activeTab, setActiveTab] = useState<'frame' | 'sticker' | 'filter'>('frame');
  const [selectedStickerUid, setSelectedStickerUid] = useState<string | null>(null);
  const [basePreviewUrl, setBasePreviewUrl] = useState<string | null>(null);
  const [stickerFilter, setStickerFilter] = useState<'all' | 'cute' | 'tech' | 'text'>('all');

  const stageRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<{
    uid: string;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  } | null>(null);

  const dims = useMemo(() => getLayoutDimensions(layoutId), [layoutId]);

  // Re-render base strip whenever frame, filter, caption, or branding changes
  useEffect(() => {
    let cancelled = false;
    composePhotoStrip({
      layoutId,
      photos,
      frameId,
      filterId,
      stickers: [], // stickers rendered interactively on overlay
      customCaption,
      branding: settings.branding,
      format: 'png',
    }).then((res) => {
      if (!cancelled) setBasePreviewUrl(res.dataUrl);
    });
    return () => {
      cancelled = true;
    };
  }, [layoutId, photos, frameId, filterId, customCaption, settings.branding]);

  const handleAddSticker = (stickerId: string) => {
    const uid = `${stickerId}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const jitterX = 0.35 + Math.random() * 0.3;
    const jitterY = 0.25 + Math.random() * 0.45;
    const item: PlacedSticker = {
      uid,
      stickerId,
      x: jitterX,
      y: jitterY,
      scale: 1,
      rotation: 0,
    };
    onChangeStickers((prev) => [...prev, item]);
    setSelectedStickerUid(uid);
  };

  const handlePointerDownSticker = (e: React.PointerEvent, s: PlacedSticker) => {
    e.stopPropagation();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    setSelectedStickerUid(s.uid);
    dragRef.current = {
      uid: s.uid,
      startX: e.clientX,
      startY: e.clientY,
      origX: s.x,
      origY: s.y,
    };
  };

  const handlePointerMoveSticker = (e: React.PointerEvent) => {
    const drag = dragRef.current;
    const stage = stageRef.current;
    if (!drag || !stage) return;
    const rect = stage.getBoundingClientRect();
    const dx = (e.clientX - drag.startX) / rect.width;
    const dy = (e.clientY - drag.startY) / rect.height;

    const nx = Math.max(0.05, Math.min(0.95, drag.origX + dx));
    const ny = Math.max(0.04, Math.min(0.96, drag.origY + dy));

    onChangeStickers((prev) =>
      prev.map((item) => (item.uid === drag.uid ? { ...item, x: nx, y: ny } : item))
    );
  };

  const handlePointerUpSticker = () => {
    dragRef.current = null;
  };

  const updateSelectedSticker = (updater: (s: PlacedSticker) => PlacedSticker) => {
    if (!selectedStickerUid) return;
    onChangeStickers((prev) =>
      prev.map((s) => (s.uid === selectedStickerUid ? updater(s) : s))
    );
  };

  const handleDeleteSelected = () => {
    if (!selectedStickerUid) return;
    onChangeStickers((prev) => prev.filter((s) => s.uid !== selectedStickerUid));
    setSelectedStickerUid(null);
  };

  const selectedSticker = stickers.find((s) => s.uid === selectedStickerUid) || null;
  const filteredStickers = STICKERS.filter(
    (s) => stickerFilter === 'all' || s.category === stickerFilter
  );

  return (
    <div className="mx-auto max-w-7xl px-3 py-4 sm:px-6">
      {/* Top Bar */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <button
          onClick={onBack}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-pink-200 bg-white px-4 py-2 text-xs font-bold text-[#4B3B59] shadow-sm hover:bg-pink-50"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Ulang / Ganti Foto</span>
        </button>

        <div className="flex items-center gap-2">
          <span className="rounded-full bg-pink-100 px-3.5 py-1 text-xs font-bold text-pink-700">
            Langkah 2: Hias Bingkai &amp; Stiker
          </span>
        </div>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-12">
        {/* LEFT: Interactive Strip Stage */}
        <div className="flex flex-col items-center lg:col-span-6">
          <div
            ref={stageRef}
            onClick={() => setSelectedStickerUid(null)}
            style={{ aspectRatio: `${dims.width} / ${dims.height}` }}
            className={`relative w-full overflow-hidden rounded-2xl border border-pink-200 bg-white shadow-2xl select-none ${
              layoutId === 'strip-4' ? 'max-w-[280px] sm:max-w-[300px]' : 'max-w-[440px]'
            }`}
          >
            {basePreviewUrl ? (
              <img
                src={basePreviewUrl}
                alt="Preview Photobooth"
                draggable={false}
                className="pointer-events-none block h-full w-full object-contain"
              />
            ) : (
              <div className="flex h-full min-h-[300px] items-center justify-center text-sm text-pink-400">
                Menyiapkan preview...
              </div>
            )}

            {/* Draggable Stickers Layer */}
            {stickers.map((s) => {
              const def = STICKERS.find((st) => st.id === s.stickerId);
              if (!def) return null;
              const isSelected = s.uid === selectedStickerUid;
              const widthPct = def.defaultWidthRatio * s.scale * 100;

              return (
                <div
                  key={s.uid}
                  onPointerDown={(e) => handlePointerDownSticker(e, s)}
                  onPointerMove={handlePointerMoveSticker}
                  onPointerUp={handlePointerUpSticker}
                  onClick={(e) => e.stopPropagation()}
                  style={{
                    left: `${s.x * 100}%`,
                    top: `${s.y * 100}%`,
                    width: `${widthPct}%`,
                    transform: `translate(-50%, -50%) rotate(${s.rotation}rad)`,
                    touchAction: 'none',
                  }}
                  className={`absolute cursor-grab active:cursor-grabbing ${
                    isSelected ? 'ring-2 ring-pink-500 ring-offset-2 rounded-lg' : ''
                  }`}
                >
                  <div
                    className="pointer-events-none w-full"
                    dangerouslySetInnerHTML={{ __html: def.previewSvg }}
                  />
                </div>
              );
            })}
          </div>

          {/* Selected Sticker Toolbar */}
          {selectedSticker ? (
            <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5 rounded-2xl border border-pink-200 bg-white px-3 py-2 shadow-md">
              <span className="mr-1 text-[11px] font-bold text-pink-600">Atur Stiker:</span>
              <button
                type="button"
                onClick={() =>
                  updateSelectedSticker((s) => ({
                    ...s,
                    scale: Math.max(0.45, +(s.scale - 0.15).toFixed(2)),
                  }))
                }
                className="cursor-pointer rounded-lg bg-pink-50 p-1.5 text-[#4B3B59] hover:bg-pink-100"
                title="Perkecil"
              >
                <ZoomOut className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() =>
                  updateSelectedSticker((s) => ({
                    ...s,
                    scale: Math.min(2.4, +(s.scale + 0.15).toFixed(2)),
                  }))
                }
                className="cursor-pointer rounded-lg bg-pink-50 p-1.5 text-[#4B3B59] hover:bg-pink-100"
                title="Perbesar"
              >
                <ZoomIn className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() =>
                  updateSelectedSticker((s) => ({ ...s, rotation: s.rotation - 0.25 }))
                }
                className="cursor-pointer rounded-lg bg-pink-50 p-1.5 text-[#4B3B59] hover:bg-pink-100"
                title="Putar Kiri"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() =>
                  updateSelectedSticker((s) => ({ ...s, rotation: s.rotation + 0.25 }))
                }
                className="cursor-pointer rounded-lg bg-pink-50 p-1.5 text-[#4B3B59] hover:bg-pink-100"
                title="Putar Kanan"
              >
                <RotateCw className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={handleDeleteSelected}
                className="cursor-pointer rounded-lg bg-rose-50 p-1.5 text-rose-600 hover:bg-rose-100"
                title="Hapus Stiker"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <p className="mt-2.5 text-center text-xs text-[#7A6888]">
              Klik stiker dari panel kanan lalu geser posisinya langsung di atas foto!
            </p>
          )}
        </div>

        {/* RIGHT: Customization Controls */}
        <div className="flex flex-col gap-4 lg:col-span-6">
          <div className="rounded-3xl border border-pink-200 bg-white p-5 shadow-md">
            {/* Tabs */}
            <div className="mb-4 grid grid-cols-3 gap-2 rounded-2xl bg-pink-50 p-1.5">
              <button
                type="button"
                onClick={() => setActiveTab('frame')}
                className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-extrabold transition ${
                  activeTab === 'frame'
                    ? 'bg-white text-pink-600 shadow-sm'
                    : 'text-[#6B5A78] hover:text-pink-600'
                }`}
              >
                <Palette className="h-4 w-4" />
                <span>Bingkai</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('sticker')}
                className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-extrabold transition ${
                  activeTab === 'sticker'
                    ? 'bg-white text-pink-600 shadow-sm'
                    : 'text-[#6B5A78] hover:text-pink-600'
                }`}
              >
                <Sticker className="h-4 w-4" />
                <span>Stiker ({stickers.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('filter')}
                className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-extrabold transition ${
                  activeTab === 'filter'
                    ? 'bg-white text-pink-600 shadow-sm'
                    : 'text-[#6B5A78] hover:text-pink-600'
                }`}
              >
                <Sparkles className="h-4 w-4" />
                <span>Filter</span>
              </button>
            </div>

            {activeTab === 'frame' && (
              <div className="space-y-4">
                <div>
                  <div className="mb-2.5 text-xs font-bold text-[#4B3B59]">
                    Pilih Warna &amp; Motif Bingkai
                  </div>
                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                    {FRAME_THEMES.map((theme) => {
                      const active = frameId === theme.id;
                      return (
                        <button
                          key={theme.id}
                          type="button"
                          onClick={() => onChangeFrame(theme.id)}
                          className={`flex cursor-pointer items-center gap-2.5 rounded-2xl border-2 p-2.5 text-left transition ${
                            active
                              ? 'border-pink-500 bg-pink-50/70 shadow-sm'
                              : 'border-slate-100 hover:border-pink-200'
                          }`}
                        >
                          <span
                            className="h-8 w-8 shrink-0 rounded-xl border border-black/15 shadow-inner"
                            style={{ background: theme.previewBg }}
                          />
                          <span className="text-xs font-bold text-[#2D2235]">{theme.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="border-t border-pink-100 pt-4">
                  <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-[#4B3B59]">
                    <Type className="h-3.5 w-3.5 text-pink-500" />
                    <span>Teks Tambahan di Frame (Opsional)</span>
                  </label>
                  <input
                    type="text"
                    maxLength={30}
                    value={customCaption}
                    onChange={(e) => onChangeCaption(e.target.value)}
                    placeholder="Contoh: Seru banget di Expo!"
                    className="w-full rounded-xl border border-pink-200 px-3.5 py-2.5 text-sm font-semibold text-[#2D2235] focus:border-pink-500 focus:outline-none"
                  />
                </div>
              </div>
            )}

            {activeTab === 'sticker' && (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex gap-1.5">
                    {(
                      [
                        ['all', 'Semua'],
                        ['cute', 'Lucu'],
                        ['tech', 'Tech'],
                        ['text', 'Badge'],
                      ] as const
                    ).map(([id, label]) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setStickerFilter(id)}
                        className={`cursor-pointer rounded-full px-3 py-1 text-xs font-bold transition ${
                          stickerFilter === id
                            ? 'bg-pink-500 text-white'
                            : 'bg-pink-50 text-[#5E4D6B] hover:bg-pink-100'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>

                  {stickers.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        onChangeStickers([]);
                        setSelectedStickerUid(null);
                      }}
                      className="cursor-pointer text-xs font-bold text-rose-500 hover:underline"
                    >
                      Hapus Semua
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4">
                  {filteredStickers.map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => handleAddSticker(st.id)}
                      className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-slate-100 bg-slate-50/70 p-2.5 transition hover:scale-[1.03] hover:border-pink-300 hover:bg-pink-50/60"
                    >
                      <div
                        className="h-12 w-16"
                        dangerouslySetInnerHTML={{ __html: st.previewSvg }}
                      />
                      <span className="mt-1 text-[11px] font-bold text-[#2D2235]">{st.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'filter' && (
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {FILTERS.map((f) => {
                  const active = filterId === f.id;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => onChangeFilter(f.id)}
                      className={`flex cursor-pointer items-center gap-2.5 rounded-2xl border-2 p-3 text-left text-xs font-bold transition ${
                        active
                          ? 'border-pink-500 bg-pink-50 text-pink-700'
                          : 'border-slate-100 hover:border-pink-200'
                      }`}
                    >
                      <span
                        className="h-6 w-6 shrink-0 rounded-full border border-black/10"
                        style={{ backgroundColor: f.swatchColor }}
                      />
                      <span>{f.name}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Primary Export CTA */}
          <button
            type="button"
            onClick={onExport}
            className="flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-full bg-gradient-to-r from-pink-500 via-rose-500 to-fuchsia-500 px-8 py-4 text-base font-extrabold text-white shadow-xl shadow-pink-300/60 transition hover:scale-[1.02]"
          >
            <span>
              {settings.outputMode === 'qr'
                ? 'Selesai & Buat QR Code'
                : 'Selesai & Simpan Foto'}
            </span>
            <ArrowRight className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  );
};
