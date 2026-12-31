import { AR_ACCESSORIES } from '../data/accessories';
import { AccessoryCategory, AccessorySelection, FILTERS, FilterId } from '../types/photobooth';
import { supportsCanvasFilter } from './canvasFilter';
import { FacePose } from './faceLandmarker';

const CATEGORY_ORDER: AccessoryCategory[] = ['face', 'glasses', 'headband', 'hat'];

interface EmojiReaction {
  emoji: string;
  intensity: number;
}

function getEmojiReaction(pose: FacePose): EmojiReaction | null {
  const { jawOpen, smile, eyeBlinkLeft, eyeBlinkRight } = pose.expressions;

  const leftClosed = eyeBlinkLeft > 0.5;
  const rightClosed = eyeBlinkRight > 0.5;
  const isWink =
    (leftClosed && eyeBlinkLeft - eyeBlinkRight > 0.35) ||
    (rightClosed && eyeBlinkRight - eyeBlinkLeft > 0.35);
  if (isWink) {
    return { emoji: '😉', intensity: Math.max(eyeBlinkLeft, eyeBlinkRight) };
  }
  if (jawOpen > 0.38 && smile > 0.45) {
    return { emoji: '😆', intensity: Math.min(1, (jawOpen + smile) / 2) };
  }
  if (jawOpen > 0.38) {
    return { emoji: '😮', intensity: jawOpen };
  }
  if (smile > 0.45) {
    return { emoji: '😊', intensity: smile };
  }
  return null;
}

function drawReactionEmoji(
  ctx: CanvasRenderingContext2D,
  reaction: EmojiReaction,
  side: number,
  eyePxDist: number
): void {
  const emojiSize = Math.max(18, eyePxDist * 0.58);
  const scale = 0.82 + 0.18 * Math.min(1, Math.max(0, reaction.intensity));

  ctx.save();
  ctx.translate(side * eyePxDist * 1.08, -eyePxDist * 0.98);
  ctx.rotate(side * 0.12);
  ctx.scale(scale, scale);

  // Soft bubble behind the emoji so it stays readable on any background
  ctx.beginPath();
  ctx.arc(0, 0, emojiSize * 0.68, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.18)';
  ctx.shadowBlur = eyePxDist * 0.14;
  ctx.shadowOffsetY = eyePxDist * 0.03;
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;

  ctx.font = `${emojiSize}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", "Twemoji Mozilla", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(reaction.emoji, 0, emojiSize * 0.06);
  ctx.restore();
}

export function renderVideoWithAr(
  ctx: CanvasRenderingContext2D,
  video: HTMLVideoElement,
  width: number,
  height: number,
  options: {
    mirrored: boolean;
    filterId: FilterId;
    accessories: AccessorySelection;
    poses: FacePose[];
    reactiveEmoji?: boolean;
  }
): void {
  const { mirrored, filterId, accessories, poses, reactiveEmoji = false } = options;
  const filterPreset = FILTERS.find((f) => f.id === filterId);

  ctx.save();
  ctx.clearRect(0, 0, width, height);

  // Draw video frame (cover fit to target aspect ratio)
  const vw = video.videoWidth || width;
  const vh = video.videoHeight || height;
  const targetRatio = width / height;
  const videoRatio = vw / vh;

  let sx = 0;
  let sy = 0;
  let sw = vw;
  let sh = vh;

  if (videoRatio > targetRatio) {
    sw = vh * targetRatio;
    sx = (vw - sw) / 2;
  } else {
    sh = vw / targetRatio;
    sy = (vh - sh) / 2;
  }

  ctx.save();
  if (
    supportsCanvasFilter &&
    filterPreset &&
    filterPreset.cssFilter !== 'none'
  ) {
    ctx.filter = filterPreset.cssFilter;
  }
  if (mirrored) {
    ctx.translate(width, 0);
    ctx.scale(-1, 1);
  }
  ctx.drawImage(video, sx, sy, sw, sh, 0, 0, width, height);
  ctx.restore();

  // Helper converting raw normalized video coordinate (0..1) into canvas pixel coordinate
  const mapPoint = (nx: number, ny: number) => {
    const px = ((nx * vw - sx) / sw) * width;
    const py = ((ny * vh - sy) / sh) * height;
    return {
      x: mirrored ? width - px : px,
      y: py,
    };
  };

  // Scale factor for eyeDistance (which is normalized to vw) into canvas pixels
  const distToPx = (normDist: number) => (normDist * vw * width) / sw;

  // Draw active accessories onto every detected face
  poses.forEach((pose, idx) => {
    const eyePxDist = distToPx(pose.eyeDistance);
    const angle = mirrored ? -pose.rollAngle : pose.rollAngle;

    for (const cat of CATEGORY_ORDER) {
      const accId = accessories[cat];
      if (!accId) continue;
      const acc = AR_ACCESSORIES.find((a) => a.id === accId);
      if (!acc) continue;

      const anchorNorm =
        acc.anchor === 'eyes'
          ? { x: pose.eyeCenterX, y: pose.eyeCenterY }
          : acc.anchor === 'forehead'
            ? { x: pose.foreheadX, y: pose.foreheadY }
            : acc.anchor === 'cheeks'
              ? { x: pose.eyeCenterX, y: pose.eyeCenterY }
              : { x: pose.topHeadX, y: pose.topHeadY };

      const anchorPx = mapPoint(anchorNorm.x, anchorNorm.y);
      const drawWidth = eyePxDist * acc.widthFactor;
      const offsetY = eyePxDist * acc.offsetYFactor;

      ctx.save();
      ctx.translate(anchorPx.x, anchorPx.y);
      ctx.rotate(angle);
      ctx.translate(0, offsetY);
      acc.draw(ctx, drawWidth);
      ctx.restore();
    }

    // Expression-reactive emoji (smile / open mouth / wink) follows the face
    if (reactiveEmoji) {
      const reaction = getEmojiReaction(pose);
      if (reaction) {
        const anchorPx = mapPoint(pose.eyeCenterX, pose.eyeCenterY);
        const side = idx % 2 === 0 ? 1 : -1;
        ctx.save();
        ctx.translate(anchorPx.x, anchorPx.y);
        ctx.rotate(angle);
        drawReactionEmoji(ctx, reaction, side, eyePxDist);
        ctx.restore();
      }
    }
  });

  ctx.restore();
}
