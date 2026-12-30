import { site } from '@/lib/site';
import { hear } from './hear';
import { kolamOf, type Kolam } from './kolam';
import { threading } from './threading';
import { above, floor as lay, type Pile } from './heap';
import { HANDS } from './lamp';
import { canFilm, film, FILM } from './film';
import { reading, tell, type Place } from './reading';
import { card, face as facing, shot, type Words } from './card';
import type { Ground, Sheet } from './paper';

/* A visit ends as a kolam: drawn in flour on a stone slab, then offered as a gift to keep. Returns the way to stop, or null where it can't run. */
export function startVisit(paper: Ground, box: HTMLElement, gift: HTMLDialogElement, places: Place[]): (() => void) | null {
  const laid = lay(); if (!laid) return null; const floor = laid, stop = new AbortController(), { signal } = stop; let live = true;
  const $ = <T extends HTMLElement = HTMLElement>(s: string) => (box.querySelector<T>(s) ?? gift.querySelector<T>(s) ?? gift.parentElement!.querySelector<T>(s))!;
  const board = $<HTMLCanvasElement>('.yours-board canvas'), press = $<HTMLButtonElement>('.yours-board'), go = $<HTMLButtonElement>('#go'), smooth = $<HTMLButtonElement>('#smooth'), still = matchMedia('(prefers-reduced-motion: reduce)');
  const read = reading(paper, places, signal);

  type Made = { kolam: Kolam; plan: ReturnType<typeof threading>; pile: Pile; sheet: Sheet };
  let S = 0, frame = 0, state: 'trail' | 'drawing' | 'done' = 'trail', player: ReturnType<typeof hear> | null = null, made: Made | null = null; const lean = { x: 0, y: 0 };
  /* On a slow device the floor is drawn smaller while it moves, and sharp again once it settles */
  let fine = 1, before = 0, settle: ReturnType<typeof setTimeout>;
  const pace = (then: () => void) => {
    clearTimeout(settle); if (sharp) { sharp = false; before = 0; return 1; }
    const now = performance.now(), gap = now - before; before = now; if (gap < 700) { if (gap > 42) fine = Math.max(0.45, fine * 0.85); else if (gap < 20) fine = Math.min(1, fine * 1.02); }
    if (fine < 1) settle = setTimeout(() => { sharp = true; then(); }, 260); return fine;
  };
  let sharp = false;
  function ask() { if (!frame) frame = requestAnimationFrame(paint); }
  const enough = () => paper.sheet().pts.length > 12;
  /** Every call makes a different kolam. */
  const make = (): Made => { const live = paper.sheet(), sheet = { ...live, pts: [...live.pts], prints: [...live.prints], marks: [...live.marks] }, kolam = kolamOf(read.visit()), plan = threading(sheet, kolam); return { sheet, kolam, plan, pile: floor.pour(plan) }; };
  const swap = (m: Made | null) => { const old = made; made = m; if (old && old !== m) floor.sweep(old.pile); };
  const YOURS = 'This is your path down the page. What held you chooses the form, and your trail becomes the line that goes round its dots.', EMPTY = 'The stone is swept clean. Read for a moment, or press on an empty spot, and come back here.', EDGE = 0.06;

  function paint() {
    frame = 0; if (!S || !live || floor.lost()) return; const g = board.getContext('2d')!, d = Math.min(2, devicePixelRatio || 1), P = Math.round(S * d); if (board.width !== P) board.width = board.height = P;
    const at = state === 'trail' ? 0 : state === 'done' || !player ? 1 : Math.min(1, Math.max(0, player.now() / player.length)), wide = 1 + EDGE * 2, R = P * pace(ask);
    g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(floor.draw(state === 'trail' ? null : made!.pile, state === 'trail' ? 0 : made!.plan.laid(at), R, R, above(-EDGE, -EDGE, wide, wide, state === 'done' ? { x: lean.x * 0.55, y: lean.y * 0.55 } : { x: 0, y: 0 }), [0.5 + lean.x * 0.62 - 0.12, 0.5 + lean.y * 0.62 + 0.18, 0.4]), 0, 0, P, P);
    g.setTransform(d, 0, 0, d, 0, 0); const flour = '#f1eee6', gold = '#ffd84d';
    if (state === 'trail') {
      const ok = enough(); go.disabled = press.disabled = !ok; smooth.hidden = !ok; const words = ok ? YOURS : EMPTY; if ($('#yours-text').textContent !== words) $('#yours-text').textContent = words;
      g.fillStyle = 'rgba(241,238,230,.4)'; for (let r = 0; r < 11; r++) for (let c = 0; c < 11; c++) { g.beginPath(); g.arc(S * (0.1 + c * 0.08), S * (0.1 + r * 0.08), 1.7, 0, 7); g.fill(); }
      const s = paper.sheet(), X = (x: number) => S * (0.07 + 0.86 * x / s.w), Y = (y: number) => S * (0.07 + 0.86 * y / s.h); g.strokeStyle = flour; g.lineWidth = 1.8; g.lineJoin = g.lineCap = 'round'; g.globalAlpha = 0.75;
      g.beginPath(); s.pts.forEach((p, i) => { i && s.pts[i - 1].s === p.s ? g.lineTo(X(p.x), Y(p.y)) : g.moveTo(X(p.x), Y(p.y)); }); g.stroke(); g.globalAlpha = 1;
      g.fillStyle = gold; for (const p of s.prints) { g.beginPath(); g.arc(X(p.rx ?? p.x), Y(p.y), 6, 0, 7); g.fill(); }
      return;
    }
    if (at < 1) { const m = EDGE / wide * S; g.save(); g.translate(m, m); made!.plan.draw(g, S - m * 2, at, flour, gold); g.restore(); }
    if (state === 'drawing') { if (at >= 1) finish(); else ask(); }
  }
  const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1), a = (t: string) => /^(an?|the|two|three) /i.test(t) || ['scales', 'steps'].includes(t) ? t.toLowerCase() : `${/^[aeiou]/i.test(t) ? 'an' : 'a'} ${t.toLowerCase()}`;
  const say = (title: string, text: string, label: string) => { $('#yours-name').textContent = title; $('#yours-text').textContent = text; go.textContent = label; };
  function begin() {
    if (state === 'drawing') { player?.stop(); return finish(); }
    swap(make());
    state = 'drawing'; box.dataset.state = state; go.textContent = 'Skip to the end'; board.scrollIntoView({ block: 'nearest', behavior: still.matches ? 'auto' : 'smooth' });
    player?.stop(); const p = hear(made!.sheet, () => { if (player === p) player = null; }); player = p; if (still.matches) finish(); else ask();
  }
  function finish() {
    state = 'done'; box.dataset.state = state; ask(); try { navigator.vibrate?.([12, 60, 24]); } catch { /* not every phone */ } const n = made!.kolam.dots.size;
    const { form, why } = made!.kolam; say(`Yours is ${a(form)}`, `${cap(why)}. ${n} dots and one line that never breaks, in flour you can brush with your hand. Across South India, where I live, people draw one at the door each morning to welcome whoever comes.`, 'Draw me another');
    press.setAttribute('aria-label', `Your kolam: ${a(form)}, with ${n} dots and one unbroken line. Press to draw a different one.`);
  }
  const reset = () => { player?.stop(); player = null; state = 'trail'; swap(null); box.dataset.state = state; say('Your path becomes a kolam', enough() ? YOURS : EMPTY, 'Turn it into a kolam'); press.setAttribute('aria-label', 'Your path through this page. Press to turn it into a kolam.'); ask(); };
  go.onclick = begin; smooth.onclick = () => { paper.smooth(); read.forget(); reset(); };
  /* A hand over the finished powder smudges it; a plain press draws it again. */
  let at: { x: number; y: number } | null = null, moved = 0;
  press.addEventListener('pointerdown', () => { moved = 0; }, { signal });
  press.addEventListener('pointermove', (e) => { const b = press.getBoundingClientRect(), p = { x: (e.clientX - b.left) / b.width, y: (e.clientY - b.top) / b.height }; if (at && state === 'done') { const dx = p.x - at.x, dy = p.y - at.y; moved += Math.hypot(dx, dy); if (floor.smudge(made!.pile, p.x * (1 + EDGE * 2) - EDGE, 1 - (p.y * (1 + EDGE * 2) - EDGE), dx * 0.85, -dy * 0.85)) ask(); } at = p; }, { signal });
  press.addEventListener('pointerleave', () => { at = null; }, { signal }); press.onclick = () => { if (state !== 'done' || moved < 0.03) begin(); };
  const off = paper.onChange(() => { if (state === 'trail') ask(); }), size = new ResizeObserver(() => { S = press.clientWidth; ask(); }); size.observe(press); reset();

  /* ---------- The gift ---------- */
  const face = $<HTMLCanvasElement>('#gift canvas'), slab = $('.slab'), note = $('#gift-note'), saveBtn = $<HTMLButtonElement>('#gift-save'), shareBtn = $<HTMLButtonElement>('#gift-share');
  const filmBtn = $<HTMLButtonElement>('#gift-film');
  type Present = { m: Made; own: boolean; pile: Pile; words: Words; visit: ReturnType<typeof read.visit>; from: number; film?: Blob };
  let given = false, present: Present | null = null, filming: AbortController | null = null, thanks: ReturnType<typeof setTimeout>, tilt = { x: 0, y: 0 }, giftFrame = 0;
  const ready = () => { const v = read.visit(); return enough() && v.ms > 12000 && new Set(v.stops.map((s) => s.id)).size > 1; };
  const LAMP = [0.12, 0.98, 0.42], redraw = () => { if (!giftFrame) giftFrame = requestAnimationFrame(drawGift); };
  function drawGift(now: number) { giftFrame = 0; if (!present || !gift.open || filming || floor.lost()) return; const k = still.matches ? 1 : Math.min(1, Math.max(0, (now - present.from) / 5200)), e = k < 1 ? k * k * (3 - 2 * k) : 2; card(face, floor!, present.pile, e, present.words, present.visit, facing({ x: tilt.x * 0.6, y: tilt.y * 0.6 }), [LAMP[0] + tilt.x * 0.9, LAMP[1] + tilt.y * 0.9, LAMP[2]], 1, pace(redraw)); if (k < 1) redraw(); }
  const write = () => { $('#gift-name').textContent = present!.words.title; $('#gift-text').textContent = present!.words.text; $('#gift-form').textContent = present!.words.form; };
  const formed = (k: Kolam) => `${cap(a(k.form))}, ${k.why}`;
  const tip = (t: string) => { note.textContent = t; clearTimeout(thanks); thanks = setTimeout(() => { note.textContent = ''; }, 5000); };
  const drop = () => { if (!present) return; floor.sweep(present.pile); if (present.own) floor.sweep(present.m.pile); present = null; };
  const mailTo = (k: Kolam) => { $<HTMLAnchorElement>('#gift-send').href = `mailto:${site.email}?subject=${encodeURIComponent('I left a kolam on your site')}&body=${encodeURIComponent(`Hello Sai,\n\nI drew this on your site just by reading it: ${a(k.form)}.\n\n${k.rows.join('\n')}\n\n`)}`; };
  function present_(m: Made, words: { title: string; text: string }, visit: Present['visit'], own: boolean) { drop(); present = { m, own, pile: floor.pour(m.plan), words: { ...words, form: formed(m.kolam) }, visit, from: performance.now() + 350 }; write(); mailTo(m.kolam); filmBtn.textContent = 'Make it a film'; redraw(); }
  function give() {
    if (gift.open) return; given = true; if (state === 'drawing') { player?.stop(); finish(); } const visit = read.visit();
    present_(made ?? make(), tell(visit), visit, !made); note.textContent = ''; gift.showModal(); $('#gift-name').focus({ preventScroll: true }); gift.scrollTop = 0; redraw();
  }
  $('#gift-close').onclick = () => gift.close(); gift.addEventListener('click', (e) => { if (e.target === gift) gift.close(); }, { signal }); gift.addEventListener('close', () => { filming?.abort(); drop(); if (state !== 'drawing') ask(); }, { signal });
  $<HTMLButtonElement>('#wrap').onclick = give;

  /* Offered once in a visit: after a quiet half minute, on the way out, or on coming back to the tab. Never over something they are doing. */
  const QUIET = 30000, busy = () => given || state === 'drawing' || document.documentElement.dataset.view === 'agent' || !!document.querySelector('dialog[open], .ask-panel, .dot-panel, .visit-ask') || !!document.activeElement?.closest('input, textarea, select, [contenteditable]') || !(getSelection()?.isCollapsed ?? true);
  const quietly = setInterval(() => { if (!document.hidden && !busy() && read.idle() > QUIET && ready()) give(); }, 1000);
  document.documentElement.addEventListener('mouseleave', (e) => { if (e.clientY <= 0 && !busy() && ready()) give(); }, { signal });
  let left = 0; document.addEventListener('visibilitychange', () => { if (document.hidden) left = Date.now(); else if (left && Date.now() - left > 4000 && !busy() && ready()) give(); }, { signal });

  /* It leans towards the hand, and the light slides over the flour */
  slab.addEventListener('pointermove', (e) => { if (still.matches) return; const b = slab.getBoundingClientRect(), x = (e.clientX - b.left) / b.width - 0.5, y = (e.clientY - b.top) / b.height - 0.5; slab.style.setProperty('--ry', `${x * 13}deg`); slab.style.setProperty('--rx', `${-y * 11}deg`); slab.style.setProperty('--lx', `${50 + x * 90}%`); slab.style.setProperty('--ly', `${50 + y * 90}%`); tilt = { x, y: -y }; redraw(); }, { signal });
  slab.addEventListener('pointerleave', () => { for (const p of ['--rx', '--ry']) slab.style.setProperty(p, '0deg'); tilt = { x: 0, y: 0 }; redraw(); }, { signal });

  const picture = () => new Promise<Blob>((done) => { const c = document.createElement('canvas'); const p = present!; card(c, floor, p.pile, 2, p.words, p.visit, facing(), LAMP); p.from = -1e6; c.toBlob((b) => done(b!), 'image/png'); });
  const keep = (data: Blob, filename: string, thank: string) => { const l = document.createElement('a'); l.href = URL.createObjectURL(data); l.download = filename; l.click(); setTimeout(() => URL.revokeObjectURL(l.href), 5000); tip(thank); };
  saveBtn.onclick = async () => { filming?.abort(); keep(await picture(), 'my-kolam.png', 'It’s yours. Thank you for coming.'); };

  /* The film is drawn frame by frame here, so it is as smooth on a slow computer as on a fast one */
  void canFilm().then((ok) => { filmBtn.hidden = !ok; });
  let quiet = false;
  filmBtn.onclick = async () => {
    if (filming) { filming.abort(); return; } const p = present!; if (p.film) return keep(p.film, 'my-kolam.mp4', quiet ? 'Your film is saved. This browser can’t add its sound.' : 'Your film is saved, with its sound.');
    const mine = filming = new AbortController(), c = Object.assign(document.createElement('canvas'), { width: FILM.w, height: FILM.h }), reel = floor.pour(p.m.plan); note.textContent = '';
    try {
      const out = await film(p.m.sheet, c, (t) => { const q = shot(t, p.m.plan.line); card(c, floor, reel, q.front, p.words, p.visit, q.cam, q.lamp, q.ink); }, (k) => { const n = `Stop (${Math.round(k * 100)}%)`; if (filmBtn.textContent !== n) filmBtn.textContent = n; const g = face.getContext('2d'); if (g && Math.round(k * FILM.fps * FILM.seconds) % 3 === 0) g.drawImage(c, 0, 0); }, mine.signal);
      if (present !== p) return; p.film = out.data; quiet = !out.sound; filmBtn.textContent = 'Save the film'; tip(quiet ? 'Your film is ready. This browser can’t add its sound.' : 'Your film is ready, with its sound.');
    } catch (e) { if (present === p) { filmBtn.textContent = 'Make it a film'; if ((e as Error)?.name !== 'AbortError') { tip('The film didn’t come out. The picture still works.'); console.warn('film', e); } } }
    finally { floor.sweep(reel); if (filming === mine) filming = null; if (present === p) { p.from = -1e6; redraw(); } }
  };
  shareBtn.onclick = async () => {
    const p = present!, reel = p.film, later: Promise<Blob> = reel ? Promise.resolve(reel) : picture(), words = `${p.words.title}. A kolam drawn by my visit to sai-prakash.vercel.app`;
    try { const file = new File([await later], reel ? 'my-kolam.mp4' : 'my-kolam.png', { type: reel ? 'video/mp4' : 'image/png' }); if (navigator.canShare?.({ files: [file] })) { await navigator.share({ files: [file], text: words }); return tip('Thank you for passing it on.'); } } catch (e) { if ((e as Error).name === 'AbortError') return; }
    try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': picture() })]); tip('Picture copied. Paste it into a message or a post.'); } catch { try { await navigator.clipboard.writeText(words); tip('Words copied. Save the picture to go with them.'); } catch { tip('Sharing is blocked here. Save it instead.'); } }
  };

  /* The slab leans towards the lamp */
  const hand = (x: number, y: number) => {
    const c = (v: number) => Math.max(-1, Math.min(1, v)), b = press.getBoundingClientRect(); if (b.bottom < 0 || b.top > innerHeight) return;
    const nx = c((x - b.left - b.width / 2) / (b.width * 0.8)), ny = c(-(y - b.top - b.height / 2) / (b.height * 0.8)); if (Math.abs(nx - lean.x) + Math.abs(ny - lean.y) > 0.008) { lean.x = nx; lean.y = ny; if (state !== 'drawing') ask(); }
  }; HANDS.add(hand);
  return () => { live = false; stop.abort(); filming?.abort(); if (gift.open) gift.close(); player?.stop(); off(); size.disconnect(); clearInterval(quietly); clearTimeout(settle); clearTimeout(thanks); cancelAnimationFrame(frame); cancelAnimationFrame(giftFrame); drop(); swap(null); HANDS.delete(hand); floor.end(); };
}
