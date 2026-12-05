import { ArAccessory } from '../types/photobooth';

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

export const AR_ACCESSORIES: ArAccessory[] = [
  // ================= GLASSES =================
  {
    id: 'pixel-deal',
    name: '8-Bit Shades',
    category: 'glasses',
    theme: 'tech',
    previewEmoji: '🕶️',
    anchor: 'eyes',
    widthFactor: 2.35,
    offsetYFactor: 0.02,
    draw: (ctx, w) => {
      const u = w / 26;
      const h = u * 6;
      ctx.save();
      ctx.translate(-w / 2, -h / 2);

      // Top bar
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(0, 0, w, u * 1.4);
      // Left lens
      ctx.fillRect(u * 1.5, u * 1.4, u * 9.5, u * 3.8);
      ctx.fillRect(u * 2.7, u * 5.2, u * 7, u * 1.2);
      // Right lens
      ctx.fillRect(u * 15, u * 1.4, u * 9.5, u * 3.8);
      ctx.fillRect(u * 16.2, u * 5.2, u * 7, u * 1.2);

      // Pixel shine
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(u * 3, u * 2, u * 1.5, u * 1.5);
      ctx.fillRect(u * 4.5, u * 3.5, u * 1.3, u * 1.3);
      ctx.fillRect(u * 16.5, u * 2, u * 1.5, u * 1.5);
      ctx.fillRect(u * 18, u * 3.5, u * 1.3, u * 1.3);
      ctx.restore();
    },
  },
  {
    id: 'heart-pink',
    name: 'Heart Pink',
    category: 'glasses',
    theme: 'cute',
    previewEmoji: '🩷',
    anchor: 'eyes',
    widthFactor: 2.45,
    offsetYFactor: 0.05,
    draw: (ctx, w) => {
      const drawHeart = (cx: number, cy: number, size: number) => {
        ctx.beginPath();
        ctx.moveTo(cx, cy + size * 0.35);
        ctx.bezierCurveTo(cx - size * 0.65, cy - size * 0.35, cx - size * 0.55, cy - size * 0.85, cx, cy - size * 0.35);
        ctx.bezierCurveTo(cx + size * 0.55, cy - size * 0.85, cx + size * 0.65, cy - size * 0.35, cx, cy + size * 0.35);
        ctx.closePath();
      };

      const lensW = w * 0.44;
      const offsetX = w * 0.24;

      // Bridge
      ctx.strokeStyle = '#FB7185';
      ctx.lineWidth = w * 0.032;
      ctx.beginPath();
      ctx.moveTo(-offsetX + lensW * 0.3, -w * 0.04);
      ctx.quadraticCurveTo(0, -w * 0.1, offsetX - lensW * 0.3, -w * 0.04);
      ctx.stroke();

      [-offsetX, offsetX].forEach((cx) => {
        drawHeart(cx, w * 0.04, lensW);
        ctx.fillStyle = 'rgba(244, 114, 182, 0.45)';
        ctx.fill();
        ctx.lineWidth = w * 0.038;
        ctx.strokeStyle = '#FFFAF0';
        ctx.stroke();
        ctx.lineWidth = w * 0.02;
        ctx.strokeStyle = '#EC4899';
        ctx.stroke();
      });
    },
  },
  {
    id: 'cyber-visor',
    name: 'Cyber Visor',
    category: 'glasses',
    theme: 'tech',
    previewEmoji: '🤖',
    anchor: 'eyes',
    widthFactor: 2.55,
    offsetYFactor: -0.02,
    draw: (ctx, w) => {
      const h = w * 0.32;
      ctx.save();
      const grad = ctx.createLinearGradient(-w / 2, 0, w / 2, 0);
      grad.addColorStop(0, 'rgba(34, 211, 238, 0.72)');
      grad.addColorStop(0.5, 'rgba(168, 85, 247, 0.65)');
      grad.addColorStop(1, 'rgba(236, 72, 153, 0.72)');

      ctx.beginPath();
      ctx.moveTo(-w * 0.48, -h * 0.48);
      ctx.lineTo(w * 0.48, -h * 0.48);
      ctx.lineTo(w * 0.42, h * 0.42);
      ctx.lineTo(w * 0.12, h * 0.24);
      ctx.lineTo(-w * 0.12, h * 0.24);
      ctx.lineTo(-w * 0.42, h * 0.42);
      ctx.closePath();

      ctx.fillStyle = grad;
      ctx.fill();
      ctx.lineWidth = w * 0.025;
      ctx.strokeStyle = '#67E8F9';
      ctx.stroke();

      // HUD scanlines inside visor
      ctx.strokeStyle = 'rgba(255,255,255,0.45)';
      ctx.lineWidth = w * 0.008;
      ctx.beginPath();
      ctx.moveTo(-w * 0.36, -h * 0.12);
      ctx.lineTo(-w * 0.14, -h * 0.12);
      ctx.moveTo(w * 0.16, h * 0.08);
      ctx.lineTo(w * 0.35, h * 0.08);
      ctx.stroke();
      ctx.restore();
    },
  },
  {
    id: 'retro-round',
    name: 'Bulat Cute',
    category: 'glasses',
    theme: 'cute',
    previewEmoji: '🤓',
    anchor: 'eyes',
    widthFactor: 2.3,
    offsetYFactor: 0.03,
    draw: (ctx, w) => {
      const r = w * 0.19;
      const offsetX = w * 0.24;

      ctx.strokeStyle = '#F59E0B';
      ctx.lineWidth = w * 0.028;

      // Bridge
      ctx.beginPath();
      ctx.arc(0, 0, w * 0.06, Math.PI, 0, false);
      ctx.stroke();

      [-offsetX, offsetX].forEach((cx) => {
        ctx.beginPath();
        ctx.arc(cx, 0, r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
        ctx.fill();
        ctx.stroke();

        // Subtle reflection
        ctx.beginPath();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
        ctx.lineWidth = w * 0.015;
        ctx.arc(cx, 0, r * 0.72, -Math.PI * 0.85, -Math.PI * 0.45);
        ctx.stroke();
        ctx.strokeStyle = '#F59E0B';
        ctx.lineWidth = w * 0.028;
      });
    },
  },
  {
    id: 'star-shades',
    name: 'Star Pop',
    category: 'glasses',
    theme: 'cute',
    previewEmoji: '⭐',
    anchor: 'eyes',
    widthFactor: 2.5,
    offsetYFactor: 0.03,
    draw: (ctx, w) => {
      const drawStar = (cx: number, cy: number, outerR: number) => {
        const innerR = outerR * 0.48;
        ctx.beginPath();
        for (let i = 0; i < 10; i++) {
          const r = i % 2 === 0 ? outerR : innerR;
          const angle = -Math.PI / 2 + (i * Math.PI) / 5;
          const x = cx + Math.cos(angle) * r;
          const y = cy + Math.sin(angle) * r;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
      };

      const offsetX = w * 0.24;
      ctx.strokeStyle = '#FBBF24';
      ctx.lineWidth = w * 0.03;
      ctx.beginPath();
      ctx.moveTo(-offsetX + w * 0.12, -w * 0.02);
      ctx.lineTo(offsetX - w * 0.12, -w * 0.02);
      ctx.stroke();

      [-offsetX, offsetX].forEach((cx) => {
        drawStar(cx, 0, w * 0.22);
        ctx.fillStyle = 'rgba(250, 204, 21, 0.45)';
        ctx.fill();
        ctx.lineWidth = w * 0.032;
        ctx.strokeStyle = '#F59E0B';
        ctx.stroke();
      });
    },
  },

  // ================= HATS & CROWNS =================
  {
    id: 'gold-crown',
    name: 'Royal Crown',
    category: 'hat',
    theme: 'cute',
    previewEmoji: '👑',
    anchor: 'topHead',
    widthFactor: 1.85,
    offsetYFactor: -1.45,
    draw: (ctx, w) => {
      const h = w * 0.62;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(-w * 0.45, h * 0.42);
      ctx.lineTo(-w * 0.5, -h * 0.25);
      ctx.lineTo(-w * 0.22, h * 0.05);
      ctx.lineTo(0, -h * 0.45);
      ctx.lineTo(w * 0.22, h * 0.05);
      ctx.lineTo(w * 0.5, -h * 0.25);
      ctx.lineTo(w * 0.45, h * 0.42);
      ctx.closePath();

      const grad = ctx.createLinearGradient(0, -h * 0.45, 0, h * 0.42);
      grad.addColorStop(0, '#FDE047');
      grad.addColorStop(1, '#F59E0B');
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.lineWidth = w * 0.035;
      ctx.strokeStyle = '#B45309';
      ctx.stroke();

      // Gems
      const gems = [
        { x: -w * 0.24, y: h * 0.2, c: '#EC4899' },
        { x: 0, y: h * 0.16, c: '#38BDF8' },
        { x: w * 0.24, y: h * 0.2, c: '#EC4899' },
      ];
      gems.forEach((g) => {
        ctx.beginPath();
        ctx.arc(g.x, g.y, w * 0.055, 0, Math.PI * 2);
        ctx.fillStyle = g.c;
        ctx.fill();
        ctx.lineWidth = w * 0.015;
        ctx.strokeStyle = '#FFFFFF';
        ctx.stroke();
      });
      ctx.restore();
    },
  },
  {
    id: 'party-cone',
    name: 'Party Hat',
    category: 'hat',
    theme: 'cute',
    previewEmoji: '🥳',
    anchor: 'topHead',
    widthFactor: 1.65,
    offsetYFactor: -1.65,
    draw: (ctx, w) => {
      const h = w * 1.1;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, -h * 0.55);
      ctx.lineTo(w * 0.42, h * 0.42);
      ctx.quadraticCurveTo(0, h * 0.52, -w * 0.42, h * 0.42);
      ctx.closePath();

      const grad = ctx.createLinearGradient(-w * 0.4, -h * 0.5, w * 0.4, h * 0.4);
      grad.addColorStop(0, '#F472B6');
      grad.addColorStop(1, '#A855F7');
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.lineWidth = w * 0.03;
      ctx.strokeStyle = '#FFFFFF';
      ctx.stroke();

      // Dots
      ctx.fillStyle = '#FEF08A';
      [
        [0, -h * 0.12],
        [-w * 0.14, h * 0.15],
        [w * 0.15, h * 0.22],
      ].forEach(([dx, dy]) => {
        ctx.beginPath();
        ctx.arc(dx, dy, w * 0.06, 0, Math.PI * 2);
        ctx.fill();
      });

      // Pom-pom
      ctx.beginPath();
      ctx.arc(0, -h * 0.57, w * 0.13, 0, Math.PI * 2);
      ctx.fillStyle = '#FDE047';
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    },
  },
  {
    id: 'pixel-cap',
    name: 'Tech Cap',
    category: 'hat',
    theme: 'tech',
    previewEmoji: '🧢',
    anchor: 'topHead',
    widthFactor: 2.3,
    offsetYFactor: -1.35,
    draw: (ctx, w) => {
      const h = w * 0.58;
      ctx.save();
      // Dome
      ctx.beginPath();
      ctx.arc(0, h * 0.12, w * 0.42, Math.PI, 0);
      ctx.closePath();
      ctx.fillStyle = '#1E293B';
      ctx.fill();
      ctx.lineWidth = w * 0.025;
      ctx.strokeStyle = '#22D3EE';
      ctx.stroke();

      // Visor brim
      ctx.beginPath();
      ctx.ellipse(w * 0.1, h * 0.16, w * 0.46, h * 0.14, 0.06, 0, Math.PI * 2);
      ctx.fillStyle = '#0F172A';
      ctx.fill();
      ctx.strokeStyle = '#38BDF8';
      ctx.stroke();

      // Tech badge
      roundRect(ctx, -w * 0.14, -h * 0.26, w * 0.28, h * 0.22, w * 0.04);
      ctx.fillStyle = '#22D3EE';
      ctx.fill();
      ctx.fillStyle = '#0F172A';
      ctx.font = `bold ${Math.round(w * 0.09)}px monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('</> ', w * 0.01, -h * 0.14);
      ctx.restore();
    },
  },
  {
    id: 'strawberry-beret',
    name: 'Pink Beret',
    category: 'hat',
    theme: 'cute',
    previewEmoji: '🍓',
    anchor: 'topHead',
    widthFactor: 2.3,
    offsetYFactor: -1.35,
    draw: (ctx, w) => {
      const h = w * 0.54;
      ctx.save();
      ctx.rotate(-0.12);
      // Stem
      ctx.strokeStyle = '#9F1239';
      ctx.lineWidth = w * 0.035;
      ctx.beginPath();
      ctx.moveTo(0, -h * 0.35);
      ctx.lineTo(w * 0.03, -h * 0.55);
      ctx.stroke();

      // Main beret puff
      ctx.beginPath();
      ctx.ellipse(0, 0, w * 0.48, h * 0.4, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#FB7185';
      ctx.fill();
      ctx.lineWidth = w * 0.028;
      ctx.strokeStyle = '#FFF1F2';
      ctx.stroke();

      // Band
      roundRect(ctx, -w * 0.38, h * 0.2, w * 0.76, h * 0.16, w * 0.05);
      ctx.fillStyle = '#E11D48';
      ctx.fill();
      ctx.restore();
    },
  },

  // ================= HEADBANDS & EARS =================
  {
    id: 'bunny-ears',
    name: 'Bunny Ears',
    category: 'headband',
    theme: 'cute',
    previewEmoji: '🐰',
    anchor: 'topHead',
    widthFactor: 2.2,
    offsetYFactor: -1.65,
    draw: (ctx, w) => {
      const earH = w * 0.72;
      const earW = w * 0.16;

      // Headband arc
      ctx.beginPath();
      ctx.strokeStyle = '#F472B6';
      ctx.lineWidth = w * 0.045;
      ctx.arc(0, w * 0.3, w * 0.42, Math.PI * 1.15, -Math.PI * 0.15);
      ctx.stroke();

      [-1, 1].forEach((dir) => {
        ctx.save();
        ctx.translate(dir * w * 0.2, -w * 0.08);
        ctx.rotate(dir * 0.18);

        ctx.beginPath();
        ctx.ellipse(0, -earH * 0.35, earW, earH * 0.5, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.lineWidth = w * 0.025;
        ctx.strokeStyle = '#F472B6';
        ctx.stroke();

        ctx.beginPath();
        ctx.ellipse(0, -earH * 0.33, earW * 0.55, earH * 0.34, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#FBCFE8';
        ctx.fill();
        ctx.restore();
      });
    },
  },
  {
    id: 'cat-ears',
    name: 'Cat Ears',
    category: 'headband',
    theme: 'cute',
    previewEmoji: '🐱',
    anchor: 'topHead',
    widthFactor: 2.25,
    offsetYFactor: -1.35,
    draw: (ctx, w) => {
      [-1, 1].forEach((dir) => {
        ctx.save();
        ctx.translate(dir * w * 0.28, 0);
        ctx.rotate(dir * 0.2);

        ctx.beginPath();
        ctx.moveTo(-w * 0.14, w * 0.1);
        ctx.lineTo(0, -w * 0.22);
        ctx.lineTo(w * 0.14, w * 0.1);
        ctx.closePath();
        ctx.fillStyle = '#3B2338';
        ctx.fill();
        ctx.lineWidth = w * 0.022;
        ctx.strokeStyle = '#F9A8D4';
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(-w * 0.08, w * 0.06);
        ctx.lineTo(0, -w * 0.12);
        ctx.lineTo(w * 0.08, w * 0.06);
        ctx.closePath();
        ctx.fillStyle = '#F472B6';
        ctx.fill();
        ctx.restore();
      });
    },
  },
  {
    id: 'bot-antenna',
    name: 'Cyber Bot',
    category: 'headband',
    theme: 'tech',
    previewEmoji: '📡',
    anchor: 'topHead',
    widthFactor: 2.1,
    offsetYFactor: -1.55,
    draw: (ctx, w) => {
      // Metal band
      ctx.beginPath();
      ctx.strokeStyle = '#94A3B8';
      ctx.lineWidth = w * 0.04;
      ctx.arc(0, w * 0.3, w * 0.42, Math.PI * 1.15, -Math.PI * 0.15);
      ctx.stroke();

      [-1, 1].forEach((dir) => {
        ctx.save();
        ctx.translate(dir * w * 0.24, -w * 0.06);
        ctx.rotate(dir * 0.22);

        ctx.strokeStyle = '#38BDF8';
        ctx.lineWidth = w * 0.028;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -w * 0.26);
        ctx.stroke();

        // Glowing orb
        ctx.beginPath();
        ctx.arc(0, -w * 0.28, w * 0.065, 0, Math.PI * 2);
        ctx.fillStyle = dir === -1 ? '#22D3EE' : '#F472B6';
        ctx.fill();
        ctx.lineWidth = w * 0.015;
        ctx.strokeStyle = '#FFFFFF';
        ctx.stroke();
        ctx.restore();
      });
    },
  },
  {
    id: 'angel-halo',
    name: 'Angel Halo',
    category: 'headband',
    theme: 'cute',
    previewEmoji: '😇',
    anchor: 'topHead',
    widthFactor: 1.9,
    offsetYFactor: -1.65,
    draw: (ctx, w) => {
      ctx.save();
      ctx.shadowColor = '#FDE047';
      ctx.shadowBlur = w * 0.12;
      ctx.beginPath();
      ctx.ellipse(0, 0, w * 0.42, w * 0.13, 0, 0, Math.PI * 2);
      ctx.lineWidth = w * 0.065;
      ctx.strokeStyle = '#FEF08A';
      ctx.stroke();
      ctx.lineWidth = w * 0.025;
      ctx.strokeStyle = '#FFFFFF';
      ctx.stroke();
      ctx.restore();
    },
  },

  // ================= FACE DECO =================
  {
    id: 'kawaii-blush',
    name: 'Kawaii Blush',
    category: 'face',
    theme: 'cute',
    previewEmoji: '🌸',
    anchor: 'cheeks',
    widthFactor: 2.4,
    offsetYFactor: 0.72,
    draw: (ctx, w) => {
      [-w * 0.34, w * 0.34].forEach((cx) => {
        const grad = ctx.createRadialGradient(cx, 0, w * 0.01, cx, 0, w * 0.14);
        grad.addColorStop(0, 'rgba(244, 114, 182, 0.72)');
        grad.addColorStop(1, 'rgba(244, 114, 182, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(cx, 0, w * 0.14, w * 0.09, 0, 0, Math.PI * 2);
        ctx.fill();

        // Sparkle heart
        ctx.fillStyle = '#FFF1F2';
        ctx.font = `${Math.round(w * 0.09)}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('✦', cx + (cx > 0 ? w * 0.04 : -w * 0.04), -w * 0.04);
      });
    },
  },
  {
    id: 'cat-whiskers',
    name: 'Cat Whiskers',
    category: 'face',
    theme: 'cute',
    previewEmoji: '🐾',
    anchor: 'cheeks',
    widthFactor: 2.35,
    offsetYFactor: 0.62,
    draw: (ctx, w) => {
      // Cute pink nose
      ctx.beginPath();
      ctx.moveTo(0, -w * 0.01);
      ctx.lineTo(-w * 0.045, -w * 0.06);
      ctx.lineTo(w * 0.045, -w * 0.06);
      ctx.closePath();
      ctx.fillStyle = '#FB7185';
      ctx.fill();

      // Whiskers
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = w * 0.018;
      ctx.lineCap = 'round';
      [-1, 1].forEach((dir) => {
        [-0.12, 0, 0.12].forEach((angle, idx) => {
          ctx.beginPath();
          ctx.moveTo(dir * w * 0.16, (idx - 1) * w * 0.04);
          ctx.lineTo(dir * w * 0.44, (idx - 1) * w * 0.06 + angle * w * 0.15);
          ctx.stroke();
        });
      });
    },
  },
  {
    id: 'retro-mustache',
    name: 'Kumis Lucu',
    category: 'face',
    theme: 'cute',
    previewEmoji: '🎭',
    anchor: 'cheeks',
    widthFactor: 1.55,
    offsetYFactor: 0.92,
    draw: (ctx, w) => {
      ctx.fillStyle = '#27272A';
      [-1, 1].forEach((dir) => {
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(
          dir * w * 0.12,
          -w * 0.14,
          dir * w * 0.34,
          -w * 0.06,
          dir * w * 0.46,
          -w * 0.16
        );
        ctx.bezierCurveTo(
          dir * w * 0.48,
          w * 0.06,
          dir * w * 0.18,
          w * 0.14,
          0,
          w * 0.04
        );
        ctx.closePath();
        ctx.fill();
      });
    },
  },
  {
    id: 'cyber-hud',
    name: 'Tech HUD',
    category: 'face',
    theme: 'tech',
    previewEmoji: '⚡',
    anchor: 'cheeks',
    widthFactor: 2.5,
    offsetYFactor: 0.65,
    draw: (ctx, w) => {
      ctx.save();
      ctx.strokeStyle = '#22D3EE';
      ctx.lineWidth = w * 0.015;
      // Left cheek circuit lines
      ctx.beginPath();
      ctx.moveTo(-w * 0.42, -w * 0.04);
      ctx.lineTo(-w * 0.26, -w * 0.04);
      ctx.lineTo(-w * 0.2, w * 0.04);
      ctx.stroke();

      ctx.fillStyle = 'rgba(34, 211, 238, 0.25)';
      roundRect(ctx, w * 0.18, -w * 0.07, w * 0.28, w * 0.12, w * 0.03);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#67E8F9';
      ctx.font = `bold ${Math.round(w * 0.065)}px monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('AI:OK', w * 0.32, -w * 0.01);
      ctx.restore();
    },
  },
];
