import QRCode from 'qrcode';
import { ImageFormat } from '../types/photobooth';

export function buildFilename(format: ImageFormat, standName: string): string {
  const safeName = (standName || 'photobooth')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 24);
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  const stamp = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
  const ext = format === 'jpeg' ? 'jpg' : 'png';
  return `${safeName || 'photobooth'}-${stamp}.${ext}`;
}

export function triggerLocalDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

export interface QrUploadResult {
  shareUrl: string;
  directUrl: string;
  qrDataUrl: string;
}

export async function uploadForQrShare(blob: Blob, filename: string): Promise<QrUploadResult> {
  const formData = new FormData();
  formData.append('file', blob, filename);

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);

  try {
    const res = await fetch('https://tmpfiles.org/api/v1/upload', {
      method: 'POST',
      body: formData,
      signal: controller.signal,
    });

    if (!res.ok) {
      throw new Error(`Upload gagal (${res.status})`);
    }

    const json = (await res.json()) as {
      status?: string;
      data?: { url?: string };
    };

    const pageUrl = json?.data?.url;
    if (!pageUrl) {
      throw new Error('URL hasil upload tidak ditemukan');
    }

    // tmpfiles.org/ID/file.png -> tmpfiles.org/dl/ID/file.png for direct download if needed
    const directUrl = pageUrl.replace('https://tmpfiles.org/', 'https://tmpfiles.org/dl/');

    const qrDataUrl = await QRCode.toDataURL(pageUrl, {
      width: 340,
      margin: 2,
      color: {
        dark: '#2D2235',
        light: '#FFFFFF',
      },
    });

    return { shareUrl: pageUrl, directUrl, qrDataUrl };
  } finally {
    clearTimeout(timer);
  }
}
