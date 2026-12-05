import React, { useEffect, useState } from 'react';
import {
  X,
  Lock,
  Download,
  QrCode,
  Camera,
  Volume2,
  Image as ImageIcon,
  Trash2,
  Check,
  ShieldCheck,
} from 'lucide-react';
import { BoothSettings } from '../types/photobooth';

interface SettingsModalProps {
  isOpen: boolean;
  settings: BoothSettings;
  onSave: (next: BoothSettings) => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  settings,
  onSave,
  onClose,
}) => {
  const [unlocked, setUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState(false);

  const [draft, setDraft] = useState<BoothSettings>(settings);
  const [cameras, setCameras] = useState<MediaDeviceInfo[]>([]);
  const [newPin, setNewPin] = useState(settings.pin);

  useEffect(() => {
    if (isOpen) {
      setDraft(settings);
      setNewPin(settings.pin);
      setPinInput('');
      setPinError(false);
      // Enumerate available video cameras
      navigator.mediaDevices
        ?.enumerateDevices()
        .then((devices) => {
          setCameras(devices.filter((d) => d.kind === 'videoinput'));
        })
        .catch(() => {});
    } else {
      setUnlocked(false);
    }
  }, [isOpen, settings]);

  if (!isOpen) return null;

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput === settings.pin) {
      setUnlocked(true);
      setPinError(false);
    } else {
      setPinError(true);
      setPinInput('');
    }
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setDraft((prev) => ({
          ...prev,
          branding: { ...prev.branding, logoDataUrl: reader.result as string },
        }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = () => {
    const cleanPin = newPin.trim().length >= 4 ? newPin.trim() : draft.pin;
    onSave({ ...draft, pin: cleanPin });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
      <div className="relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-pink-200 bg-white p-6 shadow-2xl">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 cursor-pointer rounded-full bg-pink-50 p-2 text-[#5E4D6B] transition hover:bg-pink-100"
          aria-label="Tutup Pengaturan"
        >
          <X className="h-5 w-5" />
        </button>

        {!unlocked ? (
          <form onSubmit={handleUnlock} className="flex flex-col items-center py-6 text-center">
            <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-pink-100 text-pink-600">
              <Lock className="h-7 w-7" />
            </div>
            <h3 className="font-display text-2xl font-bold text-[#2D2235]">
              Pengaturan Operator
            </h3>
            <p className="mt-1 text-sm text-[#6B5A78]">
              Masukkan PIN operator untuk mengubah mode output, kamera, atau branding stand.
              <br />
              <span className="text-xs text-pink-500">(PIN bawaan: 1234)</span>
            </p>

            <input
              type="password"
              inputMode="numeric"
              autoFocus
              value={pinInput}
              onChange={(e) => {
                setPinInput(e.target.value);
                setPinError(false);
              }}
              placeholder="••••"
              className="mt-5 w-44 rounded-2xl border-2 border-pink-200 bg-pink-50/40 px-4 py-3 text-center font-mono-tech text-2xl font-bold tracking-[0.4em] text-[#2D2235] focus:border-pink-500 focus:outline-none"
            />
            {pinError && (
              <p className="mt-2 text-xs font-bold text-rose-500">PIN salah, coba lagi ya.</p>
            )}

            <button
              type="submit"
              className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-full bg-pink-500 px-8 py-3 text-sm font-extrabold text-white shadow-md transition hover:bg-pink-600"
            >
              <ShieldCheck className="h-4 w-4" />
              <span>Buka Pengaturan</span>
            </button>
          </form>
        ) : (
          <div className="space-y-6">
            <div>
              <h3 className="font-display text-2xl font-bold text-[#2D2235]">
                Pengaturan Stand Expo
              </h3>
              <p className="text-xs text-[#6B5A78]">
                Tersimpan otomatis di browser komputer/laptop ini (tanpa server).
              </p>
            </div>

            {/* 1. Output Mode */}
            <div>
              <label className="mb-2 block text-xs font-extrabold tracking-wider text-pink-600 uppercase">
                1. Mode Pengiriman Foto ke Pengunjung
              </label>
              <div className="grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setDraft({ ...draft, outputMode: 'local' })}
                  className={`flex cursor-pointer flex-col items-start rounded-2xl border-2 p-3.5 text-left transition ${
                    draft.outputMode === 'local'
                      ? 'border-pink-500 bg-pink-50/70'
                      : 'border-slate-200 hover:border-pink-200'
                  }`}
                >
                  <div className="flex w-full items-center justify-between">
                    <Download className="h-5 w-5 text-pink-500" />
                    {draft.outputMode === 'local' && (
                      <span className="rounded-full bg-pink-500 p-0.5 text-white">
                        <Check className="h-3 w-3" />
                      </span>
                    )}
                  </div>
                  <div className="mt-2 text-sm font-bold text-[#2D2235]">
                    Simpan File di PC/Laptop
                  </div>
                  <div className="mt-0.5 text-xs text-[#6B5A78]">
                    Download PNG/JPG langsung di komputer stand (bisa lanjut kirim WA/arsip).
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setDraft({ ...draft, outputMode: 'qr' })}
                  className={`flex cursor-pointer flex-col items-start rounded-2xl border-2 p-3.5 text-left transition ${
                    draft.outputMode === 'qr'
                      ? 'border-cyan-500 bg-cyan-50/70'
                      : 'border-slate-200 hover:border-cyan-200'
                  }`}
                >
                  <div className="flex w-full items-center justify-between">
                    <QrCode className="h-5 w-5 text-cyan-600" />
                    {draft.outputMode === 'qr' && (
                      <span className="rounded-full bg-cyan-500 p-0.5 text-white">
                        <Check className="h-3 w-3" />
                      </span>
                    )}
                  </div>
                  <div className="mt-2 text-sm font-bold text-[#2D2235]">
                    Scan QR Code ke HP
                  </div>
                  <div className="mt-0.5 text-xs text-[#6B5A78]">
                    Upload otomatis tanpa akun &amp; tampilkan QR Code (perlu koneksi internet).
                  </div>
                </button>
              </div>
            </div>

            {/* 2. File Format & Camera */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-[#4B3B59]">
                  <ImageIcon className="h-3.5 w-3.5 text-pink-500" />
                  <span>Format Gambar</span>
                </label>
                <div className="flex gap-2">
                  {(['png', 'jpeg'] as const).map((fmt) => (
                    <button
                      key={fmt}
                      type="button"
                      onClick={() => setDraft({ ...draft, imageFormat: fmt })}
                      className={`flex-1 cursor-pointer rounded-xl border-2 py-2 text-xs font-extrabold uppercase transition ${
                        draft.imageFormat === fmt
                          ? 'border-pink-500 bg-pink-50 text-pink-600'
                          : 'border-slate-200 text-slate-600'
                      }`}
                    >
                      {fmt === 'jpeg' ? 'JPG' : 'PNG'}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-[#4B3B59]">
                  <Camera className="h-3.5 w-3.5 text-pink-500" />
                  <span>Pilih Webcam</span>
                </label>
                <select
                  value={draft.cameraId}
                  onChange={(e) => setDraft({ ...draft, cameraId: e.target.value })}
                  className="w-full rounded-xl border-2 border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-[#2D2235] focus:border-pink-500 focus:outline-none"
                >
                  <option value="">Otomatis (Default Kamera)</option>
                  {cameras.map((cam, idx) => (
                    <option key={cam.deviceId} value={cam.deviceId}>
                      {cam.label || `Kamera ${idx + 1}`}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* 3. Timer, Sound, Mirror */}
            <div className="grid gap-3 rounded-2xl bg-pink-50/60 p-4 sm:grid-cols-3">
              <div>
                <div className="mb-1.5 text-xs font-bold text-[#4B3B59]">Timer Jepret</div>
                <div className="flex gap-1.5">
                  {([3, 5] as const).map((sec) => (
                    <button
                      key={sec}
                      type="button"
                      onClick={() => setDraft({ ...draft, countdownSec: sec })}
                      className={`flex-1 cursor-pointer rounded-lg border py-1.5 text-xs font-bold ${
                        draft.countdownSec === sec
                          ? 'border-pink-500 bg-pink-500 text-white'
                          : 'border-pink-200 bg-white text-[#4B3B59]'
                      }`}
                    >
                      {sec} dtk
                    </button>
                  ))}
                </div>
              </div>

              <label className="flex cursor-pointer items-center justify-between rounded-xl bg-white px-3 py-2 sm:flex-col sm:items-start sm:justify-center sm:gap-1">
                <span className="flex items-center gap-1.5 text-xs font-bold text-[#4B3B59]">
                  <Volume2 className="h-3.5 w-3.5 text-pink-500" />
                  Suara Shutter
                </span>
                <input
                  type="checkbox"
                  checked={draft.soundEnabled}
                  onChange={(e) => setDraft({ ...draft, soundEnabled: e.target.checked })}
                  className="h-4 w-4 accent-pink-500"
                />
              </label>

              <label className="flex cursor-pointer items-center justify-between rounded-xl bg-white px-3 py-2 sm:flex-col sm:items-start sm:justify-center sm:gap-1">
                <span className="text-xs font-bold text-[#4B3B59]">Mirror Kamera</span>
                <input
                  type="checkbox"
                  checked={draft.mirrorDefault}
                  onChange={(e) => setDraft({ ...draft, mirrorDefault: e.target.checked })}
                  className="h-4 w-4 accent-pink-500"
                />
              </label>
            </div>

            {/* 4. Branding Stand */}
            <div className="space-y-3 rounded-2xl border border-pink-100 p-4">
              <div className="text-xs font-extrabold tracking-wider text-pink-600 uppercase">
                Branding Stand di Frame Foto
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#4B3B59]">
                    Nama Stand / Event
                  </label>
                  <input
                    type="text"
                    value={draft.branding.standName}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        branding: { ...draft.branding, standName: e.target.value },
                      })
                    }
                    placeholder="Contoh: STAND RPL EXPO"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold focus:border-pink-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#4B3B59]">
                    Teks Footer Frame
                  </label>
                  <input
                    type="text"
                    value={draft.branding.footerText}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        branding: { ...draft.branding, footerText: e.target.value },
                      })
                    }
                    placeholder="Contoh: Terima kasih sudah mampir!"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold focus:border-pink-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-pink-200 bg-pink-50 px-3.5 py-2 text-xs font-bold text-pink-700 hover:bg-pink-100">
                  <ImageIcon className="h-4 w-4" />
                  <span>{draft.branding.logoDataUrl ? 'Ganti Logo Stand' : 'Upload Logo Stand'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleLogoUpload}
                    className="hidden"
                  />
                </label>

                {draft.branding.logoDataUrl && (
                  <>
                    <img
                      src={draft.branding.logoDataUrl}
                      alt="Preview Logo"
                      className="h-9 max-w-[100px] rounded border border-slate-200 object-contain p-0.5"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          branding: { ...draft.branding, logoDataUrl: null },
                        })
                      }
                      className="inline-flex cursor-pointer items-center gap-1 text-xs font-bold text-rose-500 hover:underline"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Hapus Logo
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* 5. PIN */}
            <div className="flex items-center justify-between rounded-2xl border border-slate-200 px-4 py-3">
              <div>
                <div className="text-xs font-bold text-[#2D2235]">PIN Operator</div>
                <div className="text-[11px] text-[#6B5A78]">Minimal 4 angka/karakter</div>
              </div>
              <input
                type="text"
                maxLength={8}
                value={newPin}
                onChange={(e) => setNewPin(e.target.value)}
                className="w-28 rounded-xl border border-slate-200 px-3 py-1.5 text-center font-mono-tech text-sm font-bold focus:border-pink-500 focus:outline-none"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="cursor-pointer rounded-full border border-slate-200 px-5 py-2.5 text-sm font-bold text-slate-600 hover:bg-slate-50"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleSave}
                className="cursor-pointer rounded-full bg-gradient-to-r from-pink-500 to-fuchsia-500 px-7 py-2.5 text-sm font-extrabold text-white shadow-md hover:opacity-95"
              >
                Simpan Pengaturan
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
