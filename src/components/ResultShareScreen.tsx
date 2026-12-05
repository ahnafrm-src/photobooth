import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Copy,
  Download,
  Loader2,
  QrCode,
  RefreshCw,
  Sparkles,
  WifiOff,
  ArrowLeft,
} from 'lucide-react';
import { BoothSettings } from '../types/photobooth';
import { ComposedResult } from '../utils/stripComposer';
import {
  buildFilename,
  QrUploadResult,
  triggerLocalDownload,
  uploadForQrShare,
} from '../utils/shareService';
import { playSuccessChime } from '../utils/sound';

interface ResultShareScreenProps {
  composed: ComposedResult;
  settings: BoothSettings;
  onBackToEdit: () => void;
  onFinishSession: () => void;
}

export const ResultShareScreen: React.FC<ResultShareScreenProps> = ({
  composed,
  settings,
  onBackToEdit,
  onFinishSession,
}) => {
  const [filename] = useState(() =>
    buildFilename(settings.imageFormat, settings.branding.standName)
  );
  const [localSaved, setLocalSaved] = useState(false);

  const [qrLoading, setQrLoading] = useState(settings.outputMode === 'qr');
  const [qrResult, setQrResult] = useState<QrUploadResult | null>(null);
  const [qrError, setQrError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  // 60-second idle auto-reset for next expo visitor
  const [idleSeconds, setIdleSeconds] = useState(60);

  useEffect(() => {
    if (settings.soundEnabled) playSuccessChime();
  }, [settings.soundEnabled]);

  // Execute active output mode on mount
  useEffect(() => {
    let cancelled = false;
    if (settings.outputMode === 'local') {
      triggerLocalDownload(composed.blob, filename);
      setLocalSaved(true);
    } else {
      setQrLoading(true);
      setQrError(null);
      uploadForQrShare(composed.blob, filename)
        .then((res) => {
          if (!cancelled) {
            setQrResult(res);
            setQrLoading(false);
          }
        })
        .catch((err) => {
          if (!cancelled) {
            setQrError(
              err instanceof Error
                ? err.message
                : 'Gagal mengunggah untuk QR Code. Cek koneksi internet.'
            );
            setQrLoading(false);
          }
        });
    }
    return () => {
      cancelled = true;
    };
  }, [composed.blob, filename, settings.outputMode]);

  // Idle auto-reset countdown
  useEffect(() => {
    const timer = setInterval(() => {
      setIdleSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          onFinishSession();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [onFinishSession]);

  const resetIdle = () => setIdleSeconds(60);

  const handleManualDownload = () => {
    resetIdle();
    triggerLocalDownload(composed.blob, filename);
    setLocalSaved(true);
  };

  const handleRetryQr = () => {
    resetIdle();
    setQrLoading(true);
    setQrError(null);
    uploadForQrShare(composed.blob, filename)
      .then((res) => {
        setQrResult(res);
        setQrLoading(false);
      })
      .catch((err) => {
        setQrError(err instanceof Error ? err.message : 'Upload gagal.');
        setQrLoading(false);
      });
  };

  const handleCopyLink = () => {
    if (!qrResult) return;
    resetIdle();
    navigator.clipboard?.writeText(qrResult.shareUrl).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div
      onClick={resetIdle}
      className="mx-auto flex min-h-[calc(100vh-4.5rem)] max-w-5xl flex-col justify-center px-4 py-6"
    >
      <div className="mb-4 flex items-center justify-between">
        <button
          onClick={onBackToEdit}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-pink-200 bg-white px-4 py-2 text-xs font-bold text-[#4B3B59] shadow-sm hover:bg-pink-50"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Edit Lagi</span>
        </button>

        <div className="rounded-full bg-amber-100 px-3.5 py-1 text-xs font-bold text-amber-800">
          Otomatis reset dalam {idleSeconds} detik
        </div>
      </div>

      <div className="grid items-center gap-8 rounded-3xl border border-pink-200 bg-white/95 p-6 shadow-xl sm:p-8 lg:grid-cols-12">
        {/* Final Strip Showcase */}
        <div className="flex justify-center lg:col-span-5">
          <div className="animate-pop-in relative rounded-2xl bg-gradient-to-br from-pink-100 via-rose-50 to-cyan-100 p-4 shadow-inner">
            <img
              src={composed.dataUrl}
              alt="Hasil Photobooth"
              className="max-h-[470px] rounded-xl shadow-xl"
            />
          </div>
        </div>

        {/* Share / Download Panel */}
        <div className="flex flex-col items-center text-center lg:col-span-7 lg:items-start lg:text-left">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3.5 py-1 text-xs font-extrabold text-emerald-700">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Foto Kamu Sudah Siap!</span>
          </div>

          <h2 className="mt-3 font-display text-3xl font-bold text-[#2D2235]">
            {settings.outputMode === 'qr'
              ? 'Scan QR Code untuk Simpan ke HP!'
              : 'Foto Berhasil Disimpan!'}
          </h2>

          {settings.outputMode === 'local' ? (
            <div className="mt-4 w-full space-y-4">
              <div className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 text-left">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                <div>
                  <div className="text-sm font-bold text-[#2D2235]">
                    {localSaved
                      ? 'File otomatis ter-download ke folder Downloads komputer!'
                      : 'Klik tombol di bawah untuk menyimpan file.'}
                  </div>
                  <div className="mt-0.5 font-mono-tech text-xs text-[#5E4D6B]">{filename}</div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleManualDownload}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-r from-pink-500 to-rose-500 px-6 py-3.5 text-sm font-extrabold text-white shadow-lg transition hover:scale-[1.02] sm:w-auto"
              >
                <Download className="h-4 w-4" />
                <span>Download Ulang ({settings.imageFormat.toUpperCase()})</span>
              </button>
            </div>
          ) : (
            <div className="mt-4 w-full space-y-4">
              {qrLoading && (
                <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-cyan-200 bg-cyan-50/40 p-8">
                  <Loader2 className="h-10 w-10 animate-spin text-cyan-600" />
                  <p className="mt-3 text-sm font-bold text-[#2D2235]">
                    Sedang membuat QR Code...
                  </p>
                  <p className="text-xs text-[#6B5A78]">Mengunggah sementara ke tmpfiles.org</p>
                </div>
              )}

              {qrError && (
                <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-left">
                  <div className="flex items-center gap-2 text-sm font-bold text-rose-700">
                    <WifiOff className="h-4 w-4" />
                    <span>QR Code Gagal Dibuat (Offline / Terblokir)</span>
                  </div>
                  <p className="mt-1 text-xs text-rose-600">{qrError}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={handleRetryQr}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-700"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      <span>Coba Lagi</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleManualDownload}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-pink-300 bg-white px-4 py-2 text-xs font-bold text-pink-600 hover:bg-pink-50"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>Simpan di PC Saja</span>
                    </button>
                  </div>
                </div>
              )}

              {qrResult && !qrLoading && (
                <div className="flex flex-col items-center gap-5 rounded-2xl border border-cyan-200 bg-cyan-50/40 p-5 sm:flex-row">
                  <div className="shrink-0 rounded-2xl border-2 border-cyan-300 bg-white p-2.5 shadow-md">
                    <img
                      src={qrResult.qrDataUrl}
                      alt="QR Code Download Foto"
                      className="h-44 w-44"
                    />
                  </div>
                  <div className="space-y-2.5 text-left">
                    <div className="flex items-center gap-1.5 text-sm font-extrabold text-cyan-800">
                      <QrCode className="h-4 w-4" />
                      <span>Arahkan Kamera HP ke QR Ini</span>
                    </div>
                    <p className="text-xs text-[#5E4D6B]">
                      Setelah halaman terbuka di HP, tekan tombol <strong>Download</strong> untuk
                      menyimpan foto ke galeri HP-mu.
                    </p>
                    <div className="flex flex-wrap gap-2 pt-1">
                      <button
                        type="button"
                        onClick={handleCopyLink}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-cyan-300 bg-white px-3.5 py-1.5 text-xs font-bold text-cyan-800 hover:bg-cyan-50"
                      >
                        <Copy className="h-3.5 w-3.5" />
                        <span>{copied ? 'Link Tersalin!' : 'Salin Link'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleManualDownload}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-pink-200 bg-white px-3.5 py-1.5 text-xs font-bold text-pink-600 hover:bg-pink-50"
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span>Simpan di PC Juga</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Finish / Next Visitor */}
          <div className="mt-7 flex w-full flex-wrap items-center justify-center gap-3 border-t border-pink-100 pt-5 lg:justify-start">
            <button
              type="button"
              onClick={onFinishSession}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#2D2235] px-8 py-3.5 text-sm font-extrabold text-white shadow-lg transition hover:bg-[#3f314a]"
            >
              <RefreshCw className="h-4 w-4" />
              <span>Selesai / Pengunjung Berikutnya</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
