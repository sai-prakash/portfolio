'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { FILMS, FRAME, drawAt, frameAt, scenesIn, type Cut } from './films';
import { tellDot } from '@/components/dot/bus';
import './film.css';

/** A case study you can watch in 30 seconds, stop anywhere and drag through. */
export default function Film({ name }: { name: string }) {
  const film = FILMS[name];
  const [cut, setCut] = useState<Cut>(30);
  const [playing, setPlaying] = useState(false);
  const [voice, setVoice] = useState(false);
  const [canSpeak, setCanSpeak] = useState(false);
  const [time, setTime] = useState(4);
  const started = useRef(false), box = useRef<HTMLElement>(null), speaking = useRef(-1), hold = useRef(false);
  const list = useMemo(() => scenesIn(film, cut), [film, cut]);
  const shot = drawAt(film, cut, Math.min(time, cut));
  const over = time >= cut;

  useEffect(() => { setCanSpeak('speechSynthesis' in window); return () => { if ('speechSynthesis' in window) speechSynthesis.cancel(); tellDot({ visit: null }); }; }, []);

  /* The clock. With the voice on, a scene waits for its sentence to end. */
  useEffect(() => {
    if (!playing) return;
    let frame = 0, last = performance.now();
    const step = (now: number) => {
      const dt = Math.min(100, now - last) / 1000; last = now;
      setTime((t) => {
        const f = frameAt(film, cut, t), end = f.start + f.scene.at[cut]!; let next = t + dt;
        if (next >= end && hold.current) next = end - 0.001;
        if (next >= cut) { setPlaying(false); return cut; }
        return next;
      });
      dispatchEvent(new Event('dot:wake')); frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) tellDot({ visit: box.current?.querySelector('.film-mark') ?? null, snap: true });
    return () => { cancelAnimationFrame(frame); tellDot({ visit: null }); };
  }, [playing, cut, film]);
  /* The drawing is replaced on every frame, so tell the dot where its marker went. */
  useEffect(() => { if (playing && !matchMedia('(prefers-reduced-motion: reduce)').matches) tellDot({ visit: box.current?.querySelector('.film-mark') ?? null, snap: true }); });

  useEffect(() => {
    if (!voice || !playing || !canSpeak || speaking.current === shot.i) return;
    speaking.current = shot.i; hold.current = true; speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(shot.say.replace(/PromptForge/g, 'Prompt Forge')); u.rate = 1.02; u.lang = 'en-GB';
    u.voice = speechSynthesis.getVoices().find((v) => /en-IN/i.test(v.lang)) ?? speechSynthesis.getVoices().find((v) => /^en/i.test(v.lang)) ?? null;
    const free = () => { hold.current = false; }; u.onend = free; u.onerror = free; const safety = setTimeout(free, 14000); u.addEventListener('end', () => clearTimeout(safety));
    speechSynthesis.speak(u);
  }, [voice, playing, canSpeak, shot.i, shot.say]);
  const hush = () => { hold.current = false; speaking.current = -1; if (canSpeak) speechSynthesis.cancel(); };

  const play = () => { if (playing) { setPlaying(false); hush(); return; } tellDot({ note: 'tried' }); if (over || !started.current) setTime(0); started.current = true; speaking.current = -1; setPlaying(true); };
  const jump = (t: number) => { hush(); started.current = true; setTime(t); };
  return (
    <figure className="film" data-playing={playing || undefined} ref={box} aria-label={`${film.title}, a ${cut}-second film`}>
      <div className="film-stage">
        <svg viewBox={`0 0 ${FRAME[0]} ${FRAME[1]}`} role="img" aria-label={shot.say} dangerouslySetInnerHTML={{ __html: shot.svg }} />
        {!started.current && !playing && <button type="button" className="film-start" onClick={play}><span>Play {cut} seconds</span></button>}
      </div>
      <figcaption aria-live={playing ? 'off' : 'polite'}>{shot.say}</figcaption>
      <div className="film-bar">
        <button type="button" className="btn" onClick={play}>{playing ? 'Pause' : over ? 'Play again' : 'Play'}</button>
        <label className="film-scrub"><span className="visually-hidden">Move through the film</span><input type="range" min={0} max={cut} step={0.1} value={Math.min(time, cut)} aria-valuetext={`${Math.round(Math.min(time, cut))} of ${cut} seconds`} onChange={(e) => { setPlaying(false); jump(+e.target.value); }} style={{ '--at': `${Math.min(time, cut) / cut * 100}%` } as React.CSSProperties} />
          <i aria-hidden="true">{list.slice(0, -1).map((s, i) => <b key={s.id} style={{ left: `${list.slice(0, i + 1).reduce((n, x) => n + x.len, 0) / cut * 100}%` }} />)}</i></label>
      </div>
      <div className="film-options">
        {film.cuts.length > 1 && <fieldset><legend>Length</legend>{film.cuts.map((c) => <label key={c}><input type="radio" name={`cut-${name}`} checked={cut === c} onChange={() => { setCut(c); jump(0); }} /><span>{c} seconds</span></label>)}</fieldset>}
        {canSpeak && <button type="button" role="switch" aria-checked={voice} onClick={() => { if (voice) hush(); setVoice(!voice); }}><i aria-hidden="true" />Read it to me</button>}
      </div>
    </figure>
  );
}
