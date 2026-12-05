import React from 'react';
import { ArrowLeft, Sparkles } from 'lucide-react';
import { LAYOUTS, LayoutId } from '../types/photobooth';

interface LayoutSelectorProps {
  selectedLayout: LayoutId;
  onSelect: (id: LayoutId) => void;
  onBack: () => void;
}

export const LayoutSelector: React.FC<LayoutSelectorProps> = ({
  selectedLayout,
  onSelect,
  onBack,
}) => {
  return (
    <div className="mx-auto flex min-h-[calc(100vh-4.5rem)] max-w-5xl flex-col justify-center px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <button
          onClick={onBack}
          className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-pink-200 bg-white px-4 py-2 text-sm font-bold text-[#4B3B59] shadow-sm transition hover:bg-pink-50"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Kembali</span>
        </button>

        <div className="inline-flex items-center gap-1.5 rounded-full bg-pink-100 px-3.5 py-1 text-xs font-bold text-pink-700">
          <Sparkles className="h-3.5 w-3.5" />
          <span>Langkah 1 dari 3</span>
        </div>
      </div>

      <div className="text-center">
        <h2 className="font-display text-3xl font-bold text-[#2D2235] sm:text-4xl">
          Pilih Format Foto Favoritmu!
        </h2>
        <p className="mt-2 text-sm text-[#6B5A78] sm:text-base">
          Klik salah satu layout di bawah ini untuk langsung membuka kamera &amp; aksesori AR.
        </p>
      </div>

      <div className="mt-8 grid gap-6 sm:grid-cols-3">
        {LAYOUTS.map((layout) => {
          const isSelected = layout.id === selectedLayout;
          return (
            <button
              key={layout.id}
              onClick={() => onSelect(layout.id)}
              className={`group flex cursor-pointer flex-col items-center rounded-3xl border-2 bg-white p-6 text-center shadow-md transition-all hover:-translate-y-1.5 hover:shadow-xl ${
                isSelected
                  ? 'border-pink-500 ring-4 ring-pink-200/70'
                  : 'border-pink-100 hover:border-pink-300'
              }`}
            >
              {/* Visual Mini Frame Illustration */}
              <div className="mb-5 flex h-52 w-full items-center justify-center rounded-2xl bg-gradient-to-br from-pink-50 via-rose-50 to-violet-50 p-4">
                {layout.id === 'strip-4' && (
                  <div className="flex h-44 w-20 flex-col gap-1.5 rounded-xl border-2 border-pink-300 bg-white p-2 shadow-sm transition-transform group-hover:scale-105">
                    {[0, 1, 2, 3].map((i) => (
                      <div
                        key={i}
                        className="flex-1 rounded bg-gradient-to-r from-pink-200 to-rose-200"
                      />
                    ))}
                    <div className="h-2.5 rounded bg-pink-100" />
                  </div>
                )}
                {layout.id === 'grid-2x2' && (
                  <div className="flex h-40 w-40 flex-col justify-between rounded-xl border-2 border-violet-300 bg-white p-2.5 shadow-sm transition-transform group-hover:scale-105">
                    <div className="grid flex-1 grid-cols-2 gap-1.5">
                      {[0, 1, 2, 3].map((i) => (
                        <div
                          key={i}
                          className="rounded bg-gradient-to-br from-violet-200 to-fuchsia-200"
                        />
                      ))}
                    </div>
                    <div className="mt-2 h-3 rounded bg-violet-100" />
                  </div>
                )}
                {layout.id === 'polaroid-1' && (
                  <div className="flex h-44 w-36 flex-col justify-between rounded-xl border-2 border-cyan-300 bg-white p-2.5 shadow-sm transition-transform group-hover:scale-105">
                    <div className="aspect-square w-full rounded-lg bg-gradient-to-br from-cyan-200 to-sky-200" />
                    <div className="mt-2 h-4 rounded bg-cyan-100" />
                  </div>
                )}
              </div>

              <div className="font-display text-xl font-bold text-[#2D2235]">{layout.name}</div>
              <div className="mt-1 text-sm text-[#6B5A78]">{layout.subtitle}</div>

              <div className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-pink-500 px-5 py-2 text-xs font-extrabold text-white shadow-sm transition group-hover:bg-pink-600">
                <span>{layout.shotCount}× Jepretan</span>
                <span>→</span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
