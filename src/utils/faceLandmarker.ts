import { FaceLandmarker, FilesetResolver } from '@mediapipe/tasks-vision';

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
}

export type TrackerStatus = 'idle' | 'loading' | 'ready' | 'unavailable';

let landmarkerInstance: FaceLandmarker | null = null;
let loadPromise: Promise<FaceLandmarker | null> | null = null;

export async function initFaceLandmarker(): Promise<FaceLandmarker | null> {
  if (landmarkerInstance) return landmarkerInstance;
  if (loadPromise) return loadPromise;

  loadPromise = (async () => {
    try {
      const vision = await FilesetResolver.forVisionTasks(
        'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21/wasm'
      );
      const modelUrl =
        'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';

      try {
        landmarkerInstance = await FaceLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: modelUrl,
            delegate: 'GPU',
          },
          runningMode: 'VIDEO',
          numFaces: 4,
          minFaceDetectionConfidence: 0.45,
          minFacePresenceConfidence: 0.45,
          minTrackingConfidence: 0.45,
        });
      } catch {
        // Fallback to CPU delegate if WebGL/GPU delegate fails on school PCs
        landmarkerInstance = await FaceLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: modelUrl,
            delegate: 'CPU',
          },
          runningMode: 'VIDEO',
          numFaces: 4,
        });
      }

      return landmarkerInstance;
    } catch (err) {
      console.warn('FaceLandmarker unavailable (offline or blocked):', err);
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
      };
    }

    return raw;
  });
}
