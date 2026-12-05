import { AR_ACCESSORIES } from '../data/accessories';
import { AccessoryCategory, AccessorySelection, FILTERS, FilterId } from '../types/photobooth';
import { FacePose } from './faceLandmarker';

const CATEGORY_ORDER: AccessoryCategory[] = ['face', 'glasses', 'headband', 'hat'];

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
  }
): void {
  const { mirrored, filterId, accessories, poses } = options;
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
  if (filterPreset && filterPreset.cssFilter !== 'none') {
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
  for (const pose of poses) {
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
  }

  ctx.restore();
}
