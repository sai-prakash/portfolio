import { features } from '@/lib/gaze';

/* The camera, and the one thing read from it: which way the eyes are turned. A picture is looked at once and forgotten. */
export type Eyes = { video: HTMLVideoElement; on: (f: (v: number[] | null, t: number) => void) => void; end: () => void };
export async function openCamera(signal: AbortSignal): Promise<Eyes> {
  if (!navigator.mediaDevices?.getUserMedia) throw new Error('none');
  const stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 }, frameRate: { ideal: 30 } } });
  const stop = () => stream.getTracks().forEach((t) => t.stop());
  if (signal.aborted) { stop(); throw new Error('stopped'); } signal.addEventListener('abort', stop, { once: true });
  const video = document.createElement('video'); video.muted = true; video.playsInline = true; video.srcObject = stream;
  try {
    await video.play();
    const { FaceLandmarker } = await import('@mediapipe/tasks-vision');
    const make = (delegate: 'GPU' | 'CPU') => FaceLandmarker.createFromOptions({ wasmLoaderPath: '/gaze/vision_wasm_internal.js', wasmBinaryPath: '/gaze/vision_wasm_internal.wasm' }, { baseOptions: { modelAssetPath: '/gaze/face_landmarker.task', delegate }, runningMode: 'VIDEO', numFaces: 1, outputFaceBlendshapes: true });
    // The processor is quick enough for one small face, and leaves the graphics card to the floor
    const finder = await make('CPU').catch(() => make('GPU')); let tell: (v: number[] | null, t: number) => void = () => {}, timer = 0, last = -1, live = true;
    const end = () => { if (!live) return; live = false; clearTimeout(timer); stop(); video.srcObject = null; finder.close(); };
    const turn = () => {
      if (!live) return; const from = performance.now();
      if (video.paused && !document.hidden) video.play().catch(() => {}); // browsers pause it when its preview leaves the page
      if (!document.hidden && video.readyState >= 2 && video.currentTime !== last) { last = video.currentTime; try { const r = finder.detectForVideo(video, from), shapes = Object.fromEntries((r.faceBlendshapes[0]?.categories ?? []).map((c) => [c.categoryName, c.score])); tell(features(r.faceLandmarks[0], shapes, video.videoWidth / video.videoHeight), from); } catch { tell(null, from); } }
      // Never more than half of the time, so the page stays quick
      const took = performance.now() - from; timer = window.setTimeout(turn, Math.max(45, took));
    };
    signal.addEventListener('abort', end, { once: true }); if (signal.aborted) { end(); throw new Error('stopped'); } turn();
    return { video, on: (f) => { tell = f; }, end };
  } catch (e) { stop(); throw e; }
}
