import { render } from './hear';
import type { Sheet } from './paper';

/* The gift as a film, made on the visitor's own device. Nothing is uploaded. */
export const FILM = { w: 1080, h: 1350, fps: 30, seconds: 10 };
/** A quick look, before the film maker itself is loaded. */
export const canFilm = async () => { try { return 'VideoEncoder' in window && !!(await VideoEncoder.isConfigSupported({ codec: 'avc1.640028', width: FILM.w, height: FILM.h, bitrate: 9e6, framerate: FILM.fps })).supported; } catch { return false; } };

/** frame(t) draws the moment t onto the canvas. */
export async function film(sheet: Sheet, canvas: HTMLCanvasElement, frame: (t: number) => void, step: (done: number) => void, stop: AbortSignal): Promise<{ data: Blob; sound: boolean }> {
  const { AudioBufferSource, BufferTarget, CanvasSource, Mp4OutputFormat, Output, canEncodeAudio } = await import('mediabunny');
  const target = new BufferTarget(), out = new Output({ format: new Mp4OutputFormat({ fastStart: 'in-memory' }), target }), pictures = new CanvasSource(canvas, { codec: 'avc', bitrate: 9e6, keyFrameInterval: 2 }); out.addVideoTrack(pictures, { frameRate: FILM.fps });
  const sound = await canEncodeAudio('aac', { numberOfChannels: 2, sampleRate: 48000, bitrate: 160000 }), music = sound ? new AudioBufferSource({ codec: 'aac', bitrate: 160000 }) : null; if (music) out.addAudioTrack(music);
  try {
    await out.start(); if (music) { await music.add(await render(sheet, FILM.seconds, 7.2)); music.close(); }
    const total = FILM.fps * FILM.seconds; for (let i = 0; i < total; i++) { if (stop.aborted) throw new DOMException('Stopped', 'AbortError'); frame(i / FILM.fps); await pictures.add(i / FILM.fps, 1 / FILM.fps); step((i + 1) / total); if (i % 2) await new Promise((r) => setTimeout(r)); }
    pictures.close(); await out.finalize(); return { data: new Blob([target.buffer!], { type: 'video/mp4' }), sound };
  } catch (e) { if (out.state !== 'finalized') await out.cancel().catch(() => {}); throw e; }
}
