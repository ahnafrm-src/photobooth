import { StickerDef } from '../types/photobooth';

function drawBadge(
  ctx: CanvasRenderingContext2D,
  size: number,
  text: string,
  bg: string,
  border: string,
  fg: string,
  font = 'sans-serif'
) {
  const w = size;
  const h = size * 0.44;
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2, w, h, h * 0.45);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.lineWidth = Math.max(2, size * 0.04);
  ctx.strokeStyle = border;
  ctx.stroke();

  ctx.fillStyle = fg;
  ctx.font = `800 ${Math.round(size * 0.19)}px ${font}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 0, size * 0.01);
  ctx.restore();
}

export const STICKERS: StickerDef[] = [
  {
    id: 'sparkle-pink',
    name: 'Sparkles',
    category: 'cute',
    defaultWidthRatio: 0.18,
    previewSvg: `<svg viewBox="0 0 64 64"><path d="M24 6 L28 20 L42 24 L28 28 L24 42 L20 28 L6 24 L20 20 Z" fill="#F472B6" stroke="#FFF" stroke-width="3"/><path d="M48 34 L50.5 42 L58 44.5 L50.5 47 L48 55 L45.5 47 L38 44.5 L45.5 42 Z" fill="#FDE047" stroke="#FFF" stroke-width="2"/></svg>`,
    draw: (ctx, size) => {
      const star4 = (cx: number, cy: number, r: number, color: string) => {
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const rad = i % 2 === 0 ? r : r * 0.32;
          const a = (i * Math.PI) / 4;
          const x = cx + Math.cos(a) * rad;
          const y = cy + Math.sin(a) * rad;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.fillStyle = color;
        ctx.fill();
        ctx.lineWidth = size * 0.04;
        ctx.strokeStyle = '#FFFFFF';
        ctx.stroke();
      };
      star4(-size * 0.12, -size * 0.08, size * 0.36, '#F472B6');
      star4(size * 0.24, size * 0.2, size * 0.2, '#FDE047');
    },
  },
  {
    id: 'heart-duo',
    name: 'Love Duo',
    category: 'cute',
    defaultWidthRatio: 0.18,
    previewSvg: `<svg viewBox="0 0 64 64"><path d="M26 50 C10 38 6 24 14 16 C20 10 26 15 26 19 C26 15 32 10 38 16 C46 24 42 38 26 50 Z" fill="#FB7185" stroke="#FFF" stroke-width="3"/><path d="M46 42 C38 36 36 28 40 24 C43 21 46 23 46 26 C46 23 49 21 52 24 C56 28 54 36 46 42 Z" fill="#F472B6" stroke="#FFF" stroke-width="2.5"/></svg>`,
    draw: (ctx, size) => {
      const heart = (cx: number, cy: number, s: number, fill: string) => {
        ctx.beginPath();
        ctx.moveTo(cx, cy + s * 0.35);
        ctx.bezierCurveTo(cx - s * 0.65, cy - s * 0.25, cx - s * 0.55, cy - s * 0.78, cx, cy - s * 0.3);
        ctx.bezierCurveTo(cx + s * 0.55, cy - s * 0.78, cx + s * 0.65, cy - s * 0.25, cx, cy + s * 0.35);
        ctx.closePath();
        ctx.fillStyle = fill;
        ctx.fill();
        ctx.lineWidth = size * 0.04;
        ctx.strokeStyle = '#FFFFFF';
        ctx.stroke();
      };
      heart(-size * 0.1, 0, size * 0.65, '#FB7185');
      heart(size * 0.22, size * 0.1, size * 0.38, '#F472B6');
    },
  },
  {
    id: 'ribbon-bow',
    name: 'Pink Bow',
    category: 'cute',
    defaultWidthRatio: 0.2,
    previewSvg: `<svg viewBox="0 0 64 64"><path d="M32 32 L10 18 C6 28 6 36 10 46 Z" fill="#F472B6" stroke="#FFF" stroke-width="3"/><path d="M32 32 L54 18 C58 28 58 36 54 46 Z" fill="#F472B6" stroke="#FFF" stroke-width="3"/><circle cx="32" cy="32" r="7" fill="#EC4899" stroke="#FFF" stroke-width="3"/></svg>`,
    draw: (ctx, size) => {
      ctx.fillStyle = '#F472B6';
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = size * 0.045;
      [-1, 1].forEach((dir) => {
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(dir * size * 0.42, -size * 0.26);
        ctx.quadraticCurveTo(dir * size * 0.5, 0, dir * size * 0.42, size * 0.26);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      });
      ctx.beginPath();
      ctx.arc(0, 0, size * 0.12, 0, Math.PI * 2);
      ctx.fillStyle = '#EC4899';
      ctx.fill();
      ctx.stroke();
    },
  },
  {
    id: 'cat-paw',
    name: 'Cat Paw',
    category: 'cute',
    defaultWidthRatio: 0.17,
    previewSvg: `<svg viewBox="0 0 64 64"><ellipse cx="32" cy="40" rx="16" ry="13" fill="#FFF" stroke="#F472B6" stroke-width="3"/><ellipse cx="32" cy="41" rx="9" ry="7" fill="#FBCFE8"/><circle cx="16" cy="23" r="5.5" fill="#FFF" stroke="#F472B6" stroke-width="2.5"/><circle cx="27" cy="17" r="5.5" fill="#FFF" stroke="#F472B6" stroke-width="2.5"/><circle cx="38" cy="17" r="5.5" fill="#FFF" stroke="#F472B6" stroke-width="2.5"/><circle cx="48" cy="23" r="5.5" fill="#FFF" stroke="#F472B6" stroke-width="2.5"/></svg>`,
    draw: (ctx, size) => {
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#F472B6';
      ctx.lineWidth = size * 0.045;
      ctx.beginPath();
      ctx.ellipse(0, size * 0.12, size * 0.28, size * 0.22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.ellipse(0, size * 0.14, size * 0.15, size * 0.11, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#FBCFE8';
      ctx.fill();

      const toes = [
        [-0.27, -0.14],
        [-0.09, -0.24],
        [0.09, -0.24],
        [0.27, -0.14],
      ];
      toes.forEach(([tx, ty]) => {
        ctx.beginPath();
        ctx.arc(tx * size, ty * size, size * 0.09, 0, Math.PI * 2);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.stroke();
      });
    },
  },
  {
    id: 'pixel-heart',
    name: '8-Bit Heart',
    category: 'tech',
    defaultWidthRatio: 0.16,
    previewSvg: `<svg viewBox="0 0 64 64"><path d="M16 14 h10 v6 h12 v-6 h10 v6 h6 v14 h-6 v6 h-6 v6 h-6 v6 h-8 v-6 h-6 v-6 h-6 v-6 h-6 v-14 h6 z" fill="#EF4444" stroke="#0F172A" stroke-width="3"/></svg>`,
    draw: (ctx, size) => {
      const grid = [
        '01100110',
        '11111111',
        '11111111',
        '11111111',
        '01111110',
        '00111100',
        '00011000',
      ];
      const u = (size * 0.85) / 8;
      const ox = -u * 4;
      const oy = -u * 3.5;
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(ox - u * 0.3, oy - u * 0.3, u * 8.6, u * 7.6);
      grid.forEach((row, r) => {
        [...row].forEach((cell, c) => {
          if (cell === '1') {
            ctx.fillStyle = r === 1 && c === 1 ? '#FCA5A5' : '#F43F5E';
            ctx.fillRect(ox + c * u, oy + r * u, u + 0.5, u + 0.5);
          }
        });
      });
    },
  },
  {
    id: 'tech-rocket',
    name: 'Rocket',
    category: 'tech',
    defaultWidthRatio: 0.18,
    previewSvg: `<svg viewBox="0 0 64 64"><path d="M32 8 C42 18 44 32 40 44 L24 44 C20 32 22 18 32 8 Z" fill="#38BDF8" stroke="#0F172A" stroke-width="3"/><circle cx="32" cy="26" r="6" fill="#E0F2FE" stroke="#0F172A" stroke-width="2.5"/><path d="M24 38 L15 48 L24 44 Z" fill="#F43F5E"/><path d="M40 38 L49 48 L40 44 Z" fill="#F43F5E"/><path d="M28 44 L32 56 L36 44 Z" fill="#FACC15"/></svg>`,
    draw: (ctx, size) => {
      // Flame
      ctx.beginPath();
      ctx.moveTo(-size * 0.09, size * 0.24);
      ctx.lineTo(0, size * 0.45);
      ctx.lineTo(size * 0.09, size * 0.24);
      ctx.closePath();
      ctx.fillStyle = '#FACC15';
      ctx.fill();

      // Fins
      ctx.fillStyle = '#F43F5E';
      [-1, 1].forEach((dir) => {
        ctx.beginPath();
        ctx.moveTo(dir * size * 0.14, size * 0.12);
        ctx.lineTo(dir * size * 0.3, size * 0.3);
        ctx.lineTo(dir * size * 0.14, size * 0.24);
        ctx.closePath();
        ctx.fill();
      });

      // Body
      ctx.beginPath();
      ctx.moveTo(0, -size * 0.42);
      ctx.quadraticCurveTo(size * 0.24, -size * 0.1, size * 0.15, size * 0.24);
      ctx.lineTo(-size * 0.15, size * 0.24);
      ctx.quadraticCurveTo(-size * 0.24, -size * 0.1, 0, -size * 0.42);
      ctx.closePath();
      ctx.fillStyle = '#38BDF8';
      ctx.fill();
      ctx.lineWidth = size * 0.04;
      ctx.strokeStyle = '#0F172A';
      ctx.stroke();

      // Window
      ctx.beginPath();
      ctx.arc(0, -size * 0.06, size * 0.09, 0, Math.PI * 2);
      ctx.fillStyle = '#E0F2FE';
      ctx.fill();
      ctx.stroke();
    },
  },
  {
    id: 'badge-expo',
    name: 'EXPO VIBES',
    category: 'text',
    defaultWidthRatio: 0.28,
    previewSvg: `<svg viewBox="0 0 120 52"><rect x="4" y="6" width="112" height="40" rx="20" fill="#EC4899" stroke="#FFF" stroke-width="3"/><text x="60" y="32" text-anchor="middle" fill="#FFF" font-weight="800" font-size="16" font-family="sans-serif">EXPO VIBES!</text></svg>`,
    draw: (ctx, size) => drawBadge(ctx, size, 'EXPO VIBES!', '#EC4899', '#FFFFFF', '#FFFFFF'),
  },
  {
    id: 'badge-code',
    name: '<HELLO/>',
    category: 'tech',
    defaultWidthRatio: 0.26,
    previewSvg: `<svg viewBox="0 0 120 52"><rect x="4" y="6" width="112" height="40" rx="10" fill="#0F172A" stroke="#22D3EE" stroke-width="3"/><text x="60" y="32" text-anchor="middle" fill="#22D3EE" font-weight="800" font-size="16" font-family="monospace">&lt;HELLO/&gt;</text></svg>`,
    draw: (ctx, size) =>
      drawBadge(ctx, size, '<HELLO/>', '#0F172A', '#22D3EE', '#22D3EE', 'monospace'),
  },
  {
    id: 'badge-slay',
    name: 'SO CUTE!',
    category: 'text',
    defaultWidthRatio: 0.26,
    previewSvg: `<svg viewBox="0 0 120 52"><rect x="4" y="6" width="112" height="40" rx="20" fill="#FDE047" stroke="#3B2338" stroke-width="3"/><text x="60" y="32" text-anchor="middle" fill="#3B2338" font-weight="800" font-size="16" font-family="sans-serif">SO CUTE ★</text></svg>`,
    draw: (ctx, size) => drawBadge(ctx, size, 'SO CUTE ★', '#FDE047', '#3B2338', '#3B2338'),
  },
  {
    id: 'badge-2026',
    name: '2026 EDITION',
    category: 'text',
    defaultWidthRatio: 0.26,
    previewSvg: `<svg viewBox="0 0 120 52"><rect x="4" y="6" width="112" height="40" rx="20" fill="#8B5CF6" stroke="#FFF" stroke-width="3"/><text x="60" y="32" text-anchor="middle" fill="#FFF" font-weight="800" font-size="16" font-family="sans-serif">★ 2026 ★</text></svg>`,
    draw: (ctx, size) => drawBadge(ctx, size, '★ 2026 ★', '#8B5CF6', '#FFFFFF', '#FFFFFF'),
  },
];
