export const supportsCanvasFilter: boolean = (() => {
  if (typeof CanvasRenderingContext2D === 'undefined') return false;
  try {
    return 'filter' in CanvasRenderingContext2D.prototype;
  } catch {
    return false;
  }
})();

type ParsedFilter =
  | { type: 'brightness' | 'contrast' | 'saturate' | 'sepia' | 'grayscale'; value: number }
  | { type: 'hue-rotate'; value: number };

function parseCssFilter(cssFilter: string): ParsedFilter[] {
  const filters: ParsedFilter[] = [];
  const re = /([a-z-]+)\(([^)]+)\)/gi;
  let match: RegExpExecArray | null;

  while ((match = re.exec(cssFilter)) !== null) {
    const name = match[1].toLowerCase();
    const raw = match[2].trim();

    if (name === 'hue-rotate') {
      let degrees = parseFloat(raw);
      if (raw.endsWith('rad')) degrees = (parseFloat(raw) * 180) / Math.PI;
      else if (raw.endsWith('turn')) degrees = parseFloat(raw) * 360;
      if (Number.isFinite(degrees)) {
        filters.push({ type: 'hue-rotate', value: (degrees * Math.PI) / 180 });
      }
      continue;
    }

    if (
      name !== 'brightness' &&
      name !== 'contrast' &&
      name !== 'saturate' &&
      name !== 'sepia' &&
      name !== 'grayscale'
    ) {
      continue;
    }

    const value = raw.endsWith('%') ? parseFloat(raw) / 100 : parseFloat(raw);
    if (!Number.isFinite(value)) continue;
    filters.push({ type: name, value });
  }

  return filters;
}

function clamp01(value: number): number {
  return value < 0 ? 0 : value > 1 ? 1 : value;
}

/**
 * Pixel-level fallback for browsers (older Safari/iOS) that do not support
 * CanvasRenderingContext2D.filter. Supports the filter functions used by FILTERS.
 */
export function applyCssFilterToImageData(imageData: ImageData, cssFilter: string): void {
  if (!cssFilter || cssFilter === 'none') return;
  const filters = parseCssFilter(cssFilter);
  if (filters.length === 0) return;

  const data = imageData.data;
  for (let i = 0; i < data.length; i += 4) {
    let r = data[i] / 255;
    let g = data[i + 1] / 255;
    let b = data[i + 2] / 255;

    for (const filter of filters) {
      switch (filter.type) {
        case 'brightness':
          r *= filter.value;
          g *= filter.value;
          b *= filter.value;
          break;
        case 'contrast':
          r = (r - 0.5) * filter.value + 0.5;
          g = (g - 0.5) * filter.value + 0.5;
          b = (b - 0.5) * filter.value + 0.5;
          break;
        case 'saturate': {
          const l = 0.213 * r + 0.715 * g + 0.072 * b;
          r = l + (r - l) * filter.value;
          g = l + (g - l) * filter.value;
          b = l + (b - l) * filter.value;
          break;
        }
        case 'grayscale': {
          const l = 0.213 * r + 0.715 * g + 0.072 * b;
          r = r + (l - r) * filter.value;
          g = g + (l - g) * filter.value;
          b = b + (l - b) * filter.value;
          break;
        }
        case 'sepia': {
          const sr = 0.393 * r + 0.769 * g + 0.189 * b;
          const sg = 0.349 * r + 0.686 * g + 0.168 * b;
          const sb = 0.272 * r + 0.534 * g + 0.131 * b;
          r = r + (sr - r) * filter.value;
          g = g + (sg - g) * filter.value;
          b = b + (sb - b) * filter.value;
          break;
        }
        case 'hue-rotate': {
          const cos = Math.cos(filter.value);
          const sin = Math.sin(filter.value);
          const m00 = 0.213 + cos * 0.787 - sin * 0.213;
          const m01 = 0.715 - cos * 0.715 - sin * 0.715;
          const m02 = 0.072 - cos * 0.072 + sin * 0.928;
          const m10 = 0.213 - cos * 0.213 + sin * 0.143;
          const m11 = 0.715 + cos * 0.285 + sin * 0.14;
          const m12 = 0.072 - cos * 0.072 - sin * 0.283;
          const m20 = 0.213 - cos * 0.213 - sin * 0.787;
          const m21 = 0.715 - cos * 0.715 + sin * 0.715;
          const m22 = 0.072 + cos * 0.928 + sin * 0.072;
          const nr = r * m00 + g * m01 + b * m02;
          const ng = r * m10 + g * m11 + b * m12;
          const nb = r * m20 + g * m21 + b * m22;
          r = nr;
          g = ng;
          b = nb;
          break;
        }
      }
      r = clamp01(r);
      g = clamp01(g);
      b = clamp01(b);
    }

    data[i] = Math.round(r * 255);
    data[i + 1] = Math.round(g * 255);
    data[i + 2] = Math.round(b * 255);
  }
}
