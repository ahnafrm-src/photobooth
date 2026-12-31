import { FRAME_THEMES } from '../data/frames';
import { STICKERS } from '../data/stickers';
import { applyCssFilterToImageData, supportsCanvasFilter } from './canvasFilter';
import {
  FILTERS,
  FilterId,
  ImageFormat,
  LayoutId,
  PlacedSticker,
  StandBranding,
} from '../types/photobooth';

export interface ComposeOptions {
  layoutId: LayoutId;
  photos: string[]; // dataUrls
  frameId: string;
  filterId: FilterId;
  stickers: PlacedSticker[];
  customCaption: string;
  branding: StandBranding;
  format?: ImageFormat;
}

export interface ComposedResult {
  dataUrl: string;
  blob: Blob;
  width: number;
  height: number;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function drawPattern(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  pattern: 'none' | 'dots' | 'grid' | 'checker' | undefined,
  accentColor: string
) {
  if (!pattern || pattern === 'none') return;
  ctx.save();
  ctx.globalAlpha = 0.14;
  if (pattern === 'dots') {
    ctx.fillStyle = accentColor;
    const step = 36;
    for (let y = step / 2; y < h; y += step) {
      for (let x = step / 2; x < w; x += step) {
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (pattern === 'grid') {
    ctx.strokeStyle = accentColor;
    ctx.lineWidth = 1.5;
    const step = 44;
    for (let x = 0; x < w; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y < h; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
  } else if (pattern === 'checker') {
    ctx.fillStyle = accentColor;
    const size = 40;
    for (let y = 0; y < h; y += size) {
      for (let x = 0; x < w; x += size) {
        if (((x / size + y / size) | 0) % 2 === 0) {
          ctx.fillRect(x, y, size, size);
        }
      }
    }
  }
  ctx.restore();
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
  radius: number,
  cssFilter: string
) {
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(dx, dy, dw, dh, radius);
  ctx.clip();

  if (cssFilter !== 'none' && supportsCanvasFilter) {
    ctx.filter = cssFilter;
  }

  const targetRatio = dw / dh;
  const imgRatio = img.width / img.height;
  let sx = 0;
  let sy = 0;
  let sw = img.width;
  let sh = img.height;

  if (imgRatio > targetRatio) {
    sw = img.height * targetRatio;
    sx = (img.width - sw) / 2;
  } else {
    sh = img.width / targetRatio;
    sy = (img.height - sh) / 2;
  }

  if (cssFilter !== 'none' && !supportsCanvasFilter) {
    // Older Safari/iOS: apply the filter per-pixel on an offscreen canvas first
    const offscreen = document.createElement('canvas');
    offscreen.width = Math.max(1, Math.round(dw));
    offscreen.height = Math.max(1, Math.round(dh));
    const offCtx = offscreen.getContext('2d');
    if (offCtx) {
      offCtx.drawImage(img, sx, sy, sw, sh, 0, 0, offscreen.width, offscreen.height);
      const imageData = offCtx.getImageData(0, 0, offscreen.width, offscreen.height);
      applyCssFilterToImageData(imageData, cssFilter);
      offCtx.putImageData(imageData, 0, 0);
      ctx.drawImage(offscreen, dx, dy, dw, dh);
    } else {
      ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
    }
  } else {
    ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
  }
  ctx.restore();
}

export function getLayoutDimensions(layoutId: LayoutId): { width: number; height: number } {
  if (layoutId === 'strip-4') {
    return { width: 640, height: 1780 };
  }
  if (layoutId === 'grid-2x2') {
    return { width: 1120, height: 1120 };
  }
  return { width: 920, height: 1120 };
}

export async function composePhotoStrip(opts: ComposeOptions): Promise<ComposedResult> {
  const { layoutId, photos, frameId, filterId, stickers, customCaption, branding, format = 'png' } =
    opts;
  const theme = FRAME_THEMES.find((f) => f.id === frameId) ?? FRAME_THEMES[0];
  const filter = FILTERS.find((f) => f.id === filterId) ?? FILTERS[0];
  const { width, height } = getLayoutDimensions(layoutId);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  // Base background
  ctx.fillStyle = theme.background;
  ctx.fillRect(0, 0, width, height);
  drawPattern(ctx, width, height, theme.pattern, theme.accentColor);

  // Outer frame border
  ctx.save();
  ctx.strokeStyle = theme.borderColor;
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, width - 10, height - 10);
  ctx.restore();

  const loadedPhotos = await Promise.all(photos.map((p) => loadImage(p)));

  // Define slot rectangles
  const slots: { x: number; y: number; w: number; h: number }[] = [];
  if (layoutId === 'strip-4') {
    const padX = 44;
    const padTop = 52;
    const gap = 26;
    const slotW = width - padX * 2;
    const slotH = Math.round(slotW * 0.65);
    for (let i = 0; i < 4; i++) {
      slots.push({ x: padX, y: padTop + i * (slotH + gap), w: slotW, h: slotH });
    }
  } else if (layoutId === 'grid-2x2') {
    const pad = 52;
    const gap = 28;
    const slotW = (width - pad * 2 - gap) / 2;
    const slotH = 385;
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 2; c++) {
        slots.push({
          x: pad + c * (slotW + gap),
          y: 62 + r * (slotH + gap),
          w: slotW,
          h: slotH,
        });
      }
    }
  } else {
    // polaroid-1
    const pad = 64;
    const slotW = width - pad * 2;
    const slotH = slotW;
    slots.push({ x: pad, y: 64, w: slotW, h: slotH });
  }

  // Draw photos inside slots
  slots.forEach((slot, idx) => {
    const img = loadedPhotos[idx % loadedPhotos.length];
    if (!img) return;
    // Soft shadow behind photo
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.14)';
    ctx.shadowBlur = 16;
    ctx.shadowOffsetY = 6;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(slot.x, slot.y, slot.w, slot.h, 18);
    ctx.fill();
    ctx.restore();

    drawCoverImage(ctx, img, slot.x, slot.y, slot.w, slot.h, 18, filter.cssFilter);

    // Subtle crisp border
    ctx.save();
    ctx.strokeStyle = theme.borderColor;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(slot.x, slot.y, slot.w, slot.h, 18);
    ctx.stroke();
    ctx.restore();
  });

  // Footer / Branding Area
  const lastSlot = slots[slots.length - 1];
  const footerTop = lastSlot.y + lastSlot.h + 24;
  const footerCenterY = (footerTop + height - 20) / 2;

  ctx.save();
  let logoImg: HTMLImageElement | null = null;
  if (branding.logoDataUrl) {
    try {
      logoImg = await loadImage(branding.logoDataUrl);
    } catch {
      logoImg = null;
    }
  }

  const dateStr = new Date().toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  if (logoImg) {
    const maxLogoH = layoutId === 'strip-4' ? 58 : 66;
    const scale = maxLogoH / logoImg.height;
    const lw = Math.min(180, logoImg.width * scale);
    const lh = logoImg.height * (lw / logoImg.width);
    ctx.drawImage(logoImg, width / 2 - lw / 2, footerTop + 8, lw, lh);
  }

  const textStartY = logoImg ? footerTop + (layoutId === 'strip-4' ? 84 : 92) : footerCenterY - 22;

  // Stand Name
  ctx.fillStyle = theme.textColor;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `700 ${layoutId === 'strip-4' ? 30 : 34}px 'Fredoka', 'Plus Jakarta Sans', sans-serif`;
  ctx.fillText(branding.standName || 'EXPO PHOTOBOOTH', width / 2, textStartY);

  // Custom Caption (if any) or Footer Text
  const subLine = customCaption.trim()
    ? `${customCaption.trim()}  •  ${dateStr}`
    : `${branding.footerText || 'SnapPop! Booth'}  •  ${dateStr}`;

  ctx.fillStyle = theme.accentColor;
  ctx.font = `600 ${layoutId === 'strip-4' ? 19 : 22}px 'Plus Jakarta Sans', sans-serif`;
  ctx.fillText(subLine, width / 2, textStartY + (layoutId === 'strip-4' ? 38 : 42));
  ctx.restore();

  // Draw placed stickers on top
  for (const s of stickers) {
    const def = STICKERS.find((st) => st.id === s.stickerId);
    if (!def) continue;
    const cx = s.x * width;
    const cy = s.y * height;
    const drawSize = def.defaultWidthRatio * width * s.scale;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(s.rotation);
    def.draw(ctx, drawSize);
    ctx.restore();
  }

  const mime = format === 'jpeg' ? 'image/jpeg' : 'image/png';
  const quality = format === 'jpeg' ? 0.94 : undefined;
  const dataUrl = canvas.toDataURL(mime, quality);
  const blob = await new Promise<Blob>((resolve) => {
    canvas.toBlob((b) => resolve(b || new Blob()), mime, quality);
  });

  return { dataUrl, blob, width, height };
}
