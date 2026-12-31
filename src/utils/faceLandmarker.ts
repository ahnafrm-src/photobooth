import { FaceLandmarker, FilesetResolver } from '@mediapipe/tasks-vision';

export interface FaceExpressions {
  jawOpen: number;
  smile: number;
  eyeBlinkLeft: number;
  eyeBlinkRight: number;
}

export interface FacePose {
  eyeCenterX: number; // normalized 0..1 of raw video
  eyeCenterY: number;
  eyeDistance: number; // normalized relative to video width
  rollAngle: number; // radians in raw video space
  foreheadX: number;
  foreheadY: number;
  topHeadX: number;
  topHeadY: number;
  cheeksX: number;
  cheeksY: number;
  expressions: FaceExpressions;
}

export type TrackerStatus = 'idle' | 'loading' | 'ready' | 'unavailable';

let landmarkerInstance: FaceLandmarker | null = null;
let loadPromise: Promise<FaceLandmarker | null> | null = null;

function localAssetUrl(relativePath: string): string {
  return new URL(`./mediapipe/${relativePath}`, document.baseURI).href;
}

export async function initFaceLandmarker(): Promise<FaceLandmarker | null> {
  if (landmarkerInstance) return landmarkerInstance;
  if (loadPromise) return loadPromise;

  loadPromise = (async () => {
    try {
      // Self-hosted assets (public/mediapipe) — no external CDN dependency.
      const vision = await FilesetResolver.forVisionTasks(localAssetUrl('wasm'));
      const modelUrl = localAssetUrl('face_landmarker.task');

      const commonOptions = {
        runningMode: 'VIDEO' as const,
        numFaces: 2,
        minFaceDetectionConfidence: 0.45,
        minFacePresenceConfidence: 0.45,
        minTrackingConfidence: 0.45,
        outputFaceBlendshapes: true,
      };

      try {
        landmarkerInstance = await FaceLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: modelUrl,
            delegate: 'GPU',
          },
          ...commonOptions,
        });
      } catch {
        // Fallback to CPU delegate if WebGL/GPU delegate fails on some devices
        landmarkerInstance = await FaceLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: modelUrl,
            delegate: 'CPU',
          },
          ...commonOptions,
        });
      }

      return landmarkerInstance;
    } catch (err) {
      console.warn('FaceLandmarker unavailable:', err);
      return null;
    }
  })();

  return loadPromise;
}

// MediaPipe FaceMesh key landmark indices:
// Left eye outer: 33, Left eye inner: 133
// Right eye inner: 362, Right eye outer: 263
// Forehead top center: 10
// Nose bridge/tip: 1, Upper lip/nose base: 2
// Left cheek: 234, Right cheek: 454
export function detectFacePoses(
  landmarker: FaceLandmarker,
  video: HTMLVideoElement,
  timestampMs: number,
  prevPoses: FacePose[] = []
): FacePose[] {
  if (video.readyState < 2 || video.videoWidth === 0) return [];

  const result = landmarker.detectForVideo(video, timestampMs);
  if (!result.faceLandmarks || result.faceLandmarks.length === 0) return [];

  const aspect = video.videoHeight / video.videoWidth;
  const blendshapes = result.faceBlendshapes ?? [];

  return result.faceLandmarks.map((lm, idx) => {
    const leftEyeX = (lm[33].x + lm[133].x) / 2;
    const leftEyeY = (lm[33].y + lm[133].y) / 2;
    const rightEyeX = (lm[362].x + lm[263].x) / 2;
    const rightEyeY = (lm[362].y + lm[263].y) / 2;

    const dx = rightEyeX - leftEyeX;
    const dy = (rightEyeY - leftEyeY) * aspect;
    const eyeDistance = Math.hypot(dx, dy);
    const rollAngle = Math.atan2(dy, dx);

    const eyeCenterX = (leftEyeX + rightEyeX) / 2;
    const eyeCenterY = (leftEyeY + rightEyeY) / 2;

    const forehead = lm[10];
    const nose = lm[2];

    // Estimate top-of-head slightly above forehead along the up-vector of head tilt
    const upX = Math.sin(rollAngle);
    const upY = -Math.cos(rollAngle) / aspect;

    // Facial expression scores from the 52 MediaPipe blendshapes
    const categoryScores = new Map<string, number>();
    for (const category of blendshapes[idx]?.categories ?? []) {
      if (category.categoryName) categoryScores.set(category.categoryName, category.score);
    }
    const score = (name: string) => categoryScores.get(name) ?? 0;
    const expressions: FaceExpressions = {
      jawOpen: score('jawOpen'),
      smile: (score('mouthSmileLeft') + score('mouthSmileRight')) / 2,
      eyeBlinkLeft: score('eyeBlinkLeft'),
      eyeBlinkRight: score('eyeBlinkRight'),
    };

    const raw: FacePose = {
      eyeCenterX,
      eyeCenterY,
      eyeDistance,
      rollAngle,
      foreheadX: forehead.x,
      foreheadY: forehead.y,
      topHeadX: eyeCenterX + upX * eyeDistance * 0.1,
      topHeadY: eyeCenterY + upY * eyeDistance * 0.1,
      cheeksX: nose.x,
      cheeksY: nose.y,
      expressions,
    };

    // Smooth with previous frame if close enough
    const prev = prevPoses[idx];
    if (prev && Math.hypot(prev.eyeCenterX - raw.eyeCenterX, prev.eyeCenterY - raw.eyeCenterY) < 0.15) {
      const alpha = 0.55;
      const lerp = (a: number, b: number) => a + (b - a) * alpha;
      return {
        eyeCenterX: lerp(prev.eyeCenterX, raw.eyeCenterX),
        eyeCenterY: lerp(prev.eyeCenterY, raw.eyeCenterY),
        eyeDistance: lerp(prev.eyeDistance, raw.eyeDistance),
        rollAngle: lerp(prev.rollAngle, raw.rollAngle),
        foreheadX: lerp(prev.foreheadX, raw.foreheadX),
        foreheadY: lerp(prev.foreheadY, raw.foreheadY),
        topHeadX: lerp(prev.topHeadX, raw.topHeadX),
        topHeadY: lerp(prev.topHeadY, raw.topHeadY),
        cheeksX: lerp(prev.cheeksX, raw.cheeksX),
        cheeksY: lerp(prev.cheeksY, raw.cheeksY),
        expressions: {
          jawOpen: lerp(prev.expressions.jawOpen, raw.expressions.jawOpen),
          smile: lerp(prev.expressions.smile, raw.expressions.smile),
          eyeBlinkLeft: lerp(prev.expressions.eyeBlinkLeft, raw.expressions.eyeBlinkLeft),
          eyeBlinkRight: lerp(prev.expressions.eyeBlinkRight, raw.expressions.eyeBlinkRight),
        },
      };
    }

    return raw;
  });
}
