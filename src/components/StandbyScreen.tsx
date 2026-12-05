import React from 'react';
import { Camera, Sparkles, Wand2, Download, QrCode, Maximize2 } from 'lucide-react';
import { BoothSettings } from '../types/photobooth';

interface StandbyScreenProps {
  settings: BoothSettings;
  onStart: () => void;
  onToggleFullscreen: () => void;
}

export const StandbyScreen: React.FC<StandbyScreenProps> = ({
  settings,
  onStart,
  onToggleFullscreen,
}) => {
  const { branding, outputMode } = settings;

  return (
    <div className="relative flex min-h-[calc(100vh-4.5rem)] flex-col items-center justify-center overflow-hidden px-4 py-8">
      {/* Decorative pastel blobs */}
      <div className="pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full bg-pink-200/55 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 -bottom-24 h-80 w-80 rounded-full bg-cyan-200/55 blur-3xl" />
      <div className="pointer-events-none absolute top-1/3 right-12 h-44 w-44 rounded-full bg-amber-200/45 blur-2xl" />

      <div className="relative z-10 grid w-full max-w-5xl items-center gap-10 lg:grid-cols-12">
        {/* Left Hero */}
        <div className="flex flex-col items-center text-center lg:col-span-7 lg:items-start lg:text-left">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-pink-200 bg-white/90 px-4 py-1.5 text-sm font-bold text-pink-600 shadow-sm">
            <Sparkles className="h-4 w-4" />
            <span>{branding.standName || 'EXPO PHOTOBOOTH'}</span>
          </div>

          {branding.logoDataUrl && (
            <img
              src={branding.logoDataUrl}
              alt="Logo Stand"
              className="mb-4 h-16 max-w-[200px] object-contain"
            />
          )}

          <h1 className="font-display text-4xl leading-tight font-bold tracking-tight text-[#2D2235] sm:text-5xl lg:text-6xl">
            Abadikan Momen Serumu di{' '}
            <span className="bg-gradient-to-r from-pink-500 via-fuchsia-500 to-cyan-500 bg-clip-text text-transparent">
              SnapPop! Booth
            </span>
          </h1>

          <p className="mt-4 max-w-xl text-base text-[#5E4D6B] sm:text-lg">
            Cobain aksesori AR lucu &amp; efek ala photobooth Korea langsung dari webcam. Gratis, cepat,
            dan hasil fotonya langsung siap dibawa pulang!
          </p>

          {/* 3 quick step pills */}
          <div className="mt-6 grid w-full max-w-xl grid-cols-1 gap-2.5 sm:grid-cols-3">
            <div className="flex items-center gap-2.5 rounded-2xl border border-pink-100 bg-white/85 px-3.5 py-2.5 shadow-sm">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-pink-100 text-pink-600">
                <Camera className="h-4 w-4" />
              </span>
              <div className="text-left">
                <div className="text-xs font-bold text-[#2D2235]">1. Pose + AR</div>
                <div className="text-[11px] text-[#7A6888]">Kacamata, topi, bando</div>
              </div>
            </div>
            <div className="flex items-center gap-2.5 rounded-2xl border border-violet-100 bg-white/85 px-3.5 py-2.5 shadow-sm">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-violet-600">
                <Wand2 className="h-4 w-4" />
              </span>
              <div className="text-left">
                <div className="text-xs font-bold text-[#2D2235]">2. Hias Foto</div>
                <div className="text-[11px] text-[#7A6888]">Frame, filter &amp; stiker</div>
              </div>
            </div>
            <div className="flex items-center gap-2.5 rounded-2xl border border-cyan-100 bg-white/85 px-3.5 py-2.5 shadow-sm">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-cyan-100 text-cyan-600">
                {outputMode === 'qr' ? (
                  <QrCode className="h-4 w-4" />
                ) : (
                  <Download className="h-4 w-4" />
                )}
              </span>
              <div className="text-left">
                <div className="text-xs font-bold text-[#2D2235]">
                  3. {outputMode === 'qr' ? 'Scan QR' : 'Simpan'}
                </div>
                <div className="text-[11px] text-[#7A6888]">
                  {outputMode === 'qr' ? 'Langsung masuk HP' : 'Simpan PNG / JPG'}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
            <button
              onClick={onStart}
              className="group inline-flex cursor-pointer items-center gap-3 rounded-full bg-gradient-to-r from-pink-500 via-rose-500 to-fuchsia-500 px-9 py-4 text-lg font-extrabold text-white shadow-lg shadow-pink-300/60 transition hover:scale-[1.03] hover:shadow-xl active:scale-[0.98]"
            >
              <Camera className="h-6 w-6 transition-transform group-hover:rotate-12" />
              <span>Mulai Foto Sekarang!</span>
            </button>

            <button
              onClick={onToggleFullscreen}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-pink-200 bg-white/90 px-5 py-4 text-sm font-bold text-[#4B3B59] shadow-sm transition hover:bg-pink-50"
              title="Mode Layar Penuh untuk Stand"
            >
              <Maximize2 className="h-4 w-4 text-pink-500" />
              <span>Layar Penuh</span>
            </button>
          </div>
        </div>

        {/* Right Floating Strip Preview */}
        <div className="flex justify-center lg:col-span-5">
          <div className="animate-float-slow relative w-64 rounded-3xl border-4 border-pink-300 bg-[#FFFDF7] p-4 shadow-2xl shadow-pink-200/70 sm:w-72">
            {/* Cute floating stickers */}
            <div className="absolute -top-4 -right-4 rounded-full bg-amber-300 px-3 py-1 text-xs font-extrabold text-[#3B2338] shadow-md rotate-12">
              SO CUTE ★
            </div>
            <div className="absolute -bottom-3 -left-4 rounded-xl border-2 border-cyan-300 bg-slate-900 px-3 py-1 font-mono-tech text-xs font-bold text-cyan-300 shadow-md -rotate-6">
              &lt;EXPO/&gt;
            </div>

            <div className="space-y-2.5">
              {[
                { bg: 'from-pink-200 to-rose-100', emoji: '🕶️😄', label: 'Pose 1' },
                { bg: 'from-violet-200 to-fuchsia-100', emoji: '🐰✨', label: 'Pose 2' },
                { bg: 'from-cyan-200 to-sky-100', emoji: '🤖⚡', label: 'Pose 3' },
                { bg: 'from-amber-200 to-yellow-100', emoji: '👑🥳', label: 'Pose 4' },
              ].map((item, idx) => (
                <div
                  key={idx}
                  className={`flex h-20 items-center justify-between rounded-xl border-2 border-pink-200 bg-gradient-to-br ${item.bg} px-4`}
                >
                  <span className="text-3xl">{item.emoji}</span>
                  <span className="rounded-full bg-white/75 px-2.5 py-0.5 text-[11px] font-bold text-pink-600">
                    {item.label}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-3 text-center">
              <div className="font-display text-sm font-bold text-[#3B2338]">
                {branding.standName || 'EXPO PHOTOBOOTH'}
              </div>
              <div className="text-[11px] font-semibold text-pink-500">4-Cut Korean Strip</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
