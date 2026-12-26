// Three films. Each scene draws itself from its own clock (0 to 1), so one scene can run fast in the short cut and slowly in the long one.
import { clamp, ease, mix, Pen, ramp } from './draw.ts';

type Cut = 30 | 90 | 120;
export type Scene = { id: string; say: string; at: Partial<Record<Cut, number>>; draw: (t: number, p: Pen) => void };
export type Film = { title: string; cuts: Cut[]; scenes: Scene[] };

const W = 400, py = (i: number) => 62 + i * 31;
/** A page of eight paragraphs. `hit` is how yellow each one is. */
function page(p: Pen, x: number, o: number, ids = 0, hit: number[] = []) {
  p.box(x, 38, 172, 262, { o, line: 'var(--ink)' });
  for (let i = 0; i < 8; i++) {
    const y = py(i), h = hit[i] ?? 0, dark = h > 0.5 ? 'var(--sheet-ink)' : 'var(--ink-2)';
    p.box(x + 10, y - 7, 152, 25, { o: h * o, fill: 'var(--haldi)' });
    p.lines(x + 17, y, [134, 84 + (i * 37) % 44], (h > 0.5 ? 1 : 0.55) * o, dark);
    const on = clamp(ids * 8 - i);
    if (on > 0) { p.box(x + 10, y - 7, 152 * on, 25, { o: on * o, fill: 'none', line: 'var(--ink)', w: 1 }); p.box(x + 128, y - 14, 38, 16, { o: on * o, fill: 'var(--ink)' }); p.text(x + 147, y - 1.5, `4.${i + 1}`, 12.5, { o: on * o, fill: 'var(--paper)', mid: true }); }
  }
}
function answer(p: Pen, x: number, y: number, value: string, o = 1, was = '', from = '') {
  p.box(x, y, 146, was || from ? 92 : 74, { o, line: 'var(--ink)', r: 6 });
  p.text(x + 13, y + 25, 'Payment due', 14.5, { o, fill: 'var(--ink-2)' });
  p.text(x + 13, y + 58, value, 28, { o, bold: true });
  if (was) p.text(x + 13, y + 80, was, 14, { o, strike: true, fill: 'var(--ink-2)' });
  if (from) p.text(x + 13, y + 80, from, 14, { o, fill: 'var(--ink-2)' });
}

const GOLDEN: Film = {
  title: 'Golden datasets', cuts: [30, 90, 120],
  scenes: [
    { id: 'hand', say: 'Five people copied answers from loan documents by hand. Each one took 90 minutes.', at: { 30: 5, 90: 9, 120: 9 }, draw(t, p) {
      page(p, 22, ramp(t, 0, 0.08)); const n = clamp((t - 0.08) / 0.8) * 6, k = Math.min(5, Math.floor(n)), f = ease((n - k) * 1.6);
      p.text(232, 62, `${Math.round(clamp((t - 0.08) / 0.8) * 90)} min`, 30, { bold: true });
      for (let r = 0; r < 6; r++) for (let c = 0; c < 2; c++) p.box(232 + c * 74, 84 + r * 34, 70, 30, { line: 'var(--line)' });
      for (let r = 0; r < (n >= 6 ? 6 : k); r++) p.box(240, 96 + r * 34, 46, 6, { fill: 'var(--ink)' });
      const x = mix(40, 240, f), y = mix(py(k), 96 + k * 34, f) - Math.sin(f * Math.PI) * 44;
      if (n > 0 && n < 6) p.box(x, y, 46, 6, { fill: 'var(--ink)' }); p.at(n >= 6 ? 263 : x + 23, n >= 6 ? 269 : y + 3);
    } },
    { id: 'pages', say: 'My tool splits a document into pages. If one page fails, only that page runs again.', at: { 90: 12, 120: 12 }, draw(t, p) {
      p.text(22, 56, 'One job for each page', 17, { bold: true }); let last: [number, number] = [60, 110];
      for (let i = 0; i < 8; i++) {
        const x = 22 + (i % 4) * 92, y = 78 + Math.floor(i / 4) * 112, start = 0.08 + (i % 3) * 0.05 + Math.floor(i / 3) * 0.16, bad = i === 5, done = bad ? ramp(t, 0.78, 0.86) : ramp(t, start + 0.1, start + 0.16), fail = bad ? ramp(t, start + 0.1, start + 0.14) * (1 - ramp(t, 0.66, 0.7)) : 0;
        p.box(x, y, 76, 96, { line: fail > 0.4 ? 'var(--kumkum)' : 'var(--ink)', dash: fail > 0.4 ? '5 5' : '', w: fail > 0.4 ? 2.5 : 1.5 });
        p.lines(x + 12, y + 18, [52, 40, 52, 30, 46], fail > 0.4 ? 0.12 : 0.22 + 0.5 * done);
        p.ring(x + 60, y + 80, 9 * done); if (fail > 0.4) p.text(x + 38, y + 84, 'failed', 15, { mid: true, fill: 'var(--kumkum)' });
        if (t > start && (t < start + 0.16 || (bad && t > 0.66))) last = [x + 60, y + 80];
      }
      p.at(...last);
    } },
    { id: 'ids', say: 'Every paragraph gets an ID and a place on the page.', at: { 30: 4, 90: 9, 120: 9 }, draw(t, p) {
      const c = ramp(t, 0.05, 0.75); page(p, 114, 1, c); p.at(124, py(Math.min(7, Math.floor(c * 8))) + 5);
    } },
    { id: 'ask', say: 'The model gets the whole document and all the questions in one request.', at: { 120: 11 }, draw(t, p) {
      const a = ramp(t, 0.05, 0.3), b = ramp(t, 0.3, 0.55), c = ramp(t, 0.6, 0.85);
      for (let i = 2; i >= 0; i--) { p.box(24 + i * 7, 48 - i * 6 + 6, 92, 116, { o: a, line: 'var(--ink)' }); if (!i) p.lines(36, 72, [66, 52, 66, 40, 60, 66, 30], a * 0.6); }
      p.text(24, 200, 'The document', 15, { o: a }); ['Payment due?', 'Notice period?', 'Which law?'].forEach((q, i) => { p.box(24, 222 + i * 29, 116, 24, { o: b, line: 'var(--line)' }); p.text(32, 239 + i * 29, q, 14, { o: b }); });
      p.box(216, 116, 150, 96, { line: 'var(--ink)', r: 8, fill: 'var(--ink)' }); p.text(291, 171, 'Model', 22, { fill: 'var(--paper)', bold: true, mid: true });
      p.link(140, 110, 216, 152, a); p.link(140, 262, 216, 178, b); const d = c; p.at(mix(216, 291, d), mix(152, 250, d)); p.text(291, 282, 'Answers, each with an ID', 15, { o: c, mid: true }); p.path('M291 212V240', { o: c });
    } },
    { id: 'answer', say: 'The AI gives an answer and names the paragraph it came from.', at: { 30: 5, 90: 10, 120: 9 }, draw(t, p) {
      const a = ramp(t, 0.1, 0.35), b = ramp(t, 0.4, 0.65); page(p, 22, 1, 1, [0, 0, 0, 0, 0, b]); answer(p, 238, 92, '60 days', a);
      p.link(238, 142, 192, py(5) + 5, b); p.at(mix(238, 190, b), mix(142, py(5) + 5, b));
    } },
    { id: 'second', say: 'A second model looks for a better paragraph. Here, the two disagree.', at: { 90: 14, 120: 13 }, draw(t, p) {
      const b = ramp(t, 0.12, 0.35), c = ramp(t, 0.4, 0.6); page(p, 22, 1, 1, [0, 0, c, 0, 0, 1 - 0.4 * c]);
      answer(p, 238, 176, '60 days', 1, '', 'First model, 4.6'); answer(p, 238, 48, '30 days', c, '', 'Second model, 4.3');
      p.link(238, 226, 192, py(5) + 5, 1); p.link(238, 98, 192, py(2) + 5, c); const s = Math.floor(clamp((t - 0.12) / 0.26) * 5); p.at(190, b < 1 ? py([7, 0, 6, 1, 2, 2][s]) + 5 : py(2) + 5);
    } },
    { id: 'pick', say: 'The reviewer sees both answers with their evidence. They pick one, or reject both.', at: { 90: 14, 120: 13 }, draw(t, p) {
      const c = ramp(t, 0.35, 0.55), h = ramp(t, 0.1, 0.35); page(p, 22, 1, 1, [0, 0, 1, 0, 0, 0.6 * (1 - c)]);
      answer(p, 238, 40, '30 days', 1, '', 'Paragraph 4.3'); answer(p, 238, 146, '60 days', 1 - 0.65 * c, '', 'Paragraph 4.6'); p.link(238, 90, 192, py(2) + 5); p.link(238, 196, 192, py(5) + 5, 1 - c);
      p.box(238, 254, 146, 36, { line: 'var(--ink)', r: 6, w: 1 }); p.text(311, 277, 'Reject both', 15.5, { mid: true });
      p.box(234, 36, 154, 100, { o: c, fill: 'none', line: 'var(--ink)', w: 3.5, r: 9 }); p.at(mix(311, 362, h), mix(272, 66, h));
    } },
    { id: 'correct', say: 'The AI was wrong. A person moves the marker to the right paragraph.', at: { 30: 6 }, draw(t, p) {
      const d = ramp(t, 0.2, 0.55), x = 190 + Math.sin(d * Math.PI) * 22, y = mix(py(5), py(2), d) + 5; page(p, 22, 1, 1, [0, 0, d, 0, 0, 1 - 0.75 * d]);
      const ok = d > 0.95; answer(p, 238, 92, ok ? '30 days' : '60 days', 1, ok ? '60 days' : ''); p.link(238, 142, x, y); p.at(x, y);
    } },
    { id: 'test', say: 'The right answer joins the golden dataset. The next AI is tested on it.', at: { 30: 5, 90: 12, 120: 11 }, draw(t, p) {
      p.text(56, 56, 'Test for the next model', 18, { bold: true }); const rows: [string, string][] = [['Payment due', '30 days'], ['Notice period', '90 days'], ['Governing law', 'Not stated'], ['Late fee', 'Not stated']];
      let k = 0; rows.forEach(([q, a], i) => { const o = ramp(t, 0.03 + i * 0.05, 0.14 + i * 0.05), v = ramp(t, 0.4 + i * 0.12, 0.48 + i * 0.12), y = 76 + i * 54; p.box(56, y, 288, 46, { o, line: 'var(--line)' }); p.text(70, y + 29, q, 16, { o }); p.text(196, y + 29, a, 16, { o, bold: true }); if (v > 0.05) { p.ring(320, y + 23, 10 * v, i === 2 ? { fill: 'none', dash: '4 4' } : {}); k = i; } });
      p.at(320, 99 + (t > 0.4 ? k : 0) * 54);
    } },
    { id: 'nothing', say: 'Sometimes the contract doesn’t say. Then “not stated” is the right answer.', at: { 120: 11 }, draw(t, p) {
      const a = ramp(t, 0.1, 0.35), b = ramp(t, 0.5, 0.7); page(p, 22, 1, 1, [0, 0, 0, 0, 0, 0, 0]); p.box(222, 92, 164, 100, { line: 'var(--ink)', r: 6 }); p.text(235, 118, 'Notice period', 14.5, { fill: 'var(--ink-2)' });
      p.text(235, 152, '“Reasonable”', 22, { o: a * (1 - b) }); p.text(235, 152, 'Not stated', 24, { o: b, bold: true }); p.text(235, 177, b > 0.5 ? 'Someone follows it up' : 'That isn’t a number', 14, { o: a, fill: 'var(--ink-2)' }); p.at(364, 116);
    } },
    { id: 'mine', say: 'I designed it and wrote most of the code. We were a team of five.', at: { 120: 10 }, draw(t, p) {
      ['Watched people work', 'Designed the review', 'Built the PDF viewer', 'Built the pipeline'].forEach((w, i) => { const o = ramp(t, 0.05 + i * 0.13, 0.17 + i * 0.13); p.ring(64, 82 + i * 56, 9 * o); p.text(90, 89 + i * 56, w, 21, { o, bold: true }); if (o > 0.2) p.at(64, 82 + i * 56); });
    } },
    { id: 'result', say: '90 minutes became 20. More than 15 projects use it.', at: { 30: 5, 90: 10, 120: 12 }, draw(t, p) {
      const b = ramp(t, 0.18, 0.5), w = mix(352, 352 * 20 / 90, b); p.box(24, 66, 352, 76, { fill: 'var(--line)' }); p.text(42, 116, '90 minutes', 32, { bold: true }); p.box(24, 156, w, 76, { fill: 'var(--haldi)' }); p.text(b > 0.4 ? 24 + w + 14 : 42, 206, `${Math.round(mix(90, 20, b))}`, 32, { bold: true, fill: b > 0.4 ? 'var(--ink)' : 'var(--sheet-ink)' });
      p.text(24, 268, 'per document, checked by a person', 17, { fill: 'var(--ink-2)' }); p.at(24 + w, 194);
    } },
  ],
};

/** A small app screen. Parts can be wrong, and the button can be missing. */
function screen(p: Pen, x: number, wrong: number, send: number) {
  p.box(x, 34, 168, 270, { line: 'var(--ink)', r: 14 }); p.text(x + 18, 72, 'Send money', 18, { bold: true });
  ['To', 'Amount'].forEach((l, i) => { p.text(x + 18, 104 + i * 62, l, 13.5, { fill: 'var(--ink-2)' }); p.box(x + 18 + (i ? 7 * wrong : 0), 111 + i * 62, 132, 32, { line: 'var(--ink-2)', r: 5 }); });
  p.lines(x + 18, 232, [100, 70], 0.35 + 0.1 * (1 - wrong)); if (send > 0.02) { p.box(x + 18, 256, 132, 34, { o: send, fill: wrong > 0.5 ? 'var(--ink-2)' : 'var(--ink)', r: 5 + 10 * wrong }); p.text(x + 84, 278, 'Send', 15.5, { o: send, fill: 'var(--paper)', mid: true, bold: true }); }
}
const check = (p: Pen, y: number, label: string, o: number, ok: boolean) => { p.box(222, y, 162, 44, { o, line: 'var(--line)' }); p.ring(244, y + 22, 10 * o, ok ? {} : { fill: 'none', dash: '4 4' }); p.text(264, y + 28, label, 15.5, { o }); };

const LINTER: Film = {
  title: 'Design system compliance', cuts: [30],
  scenes: [
    { id: 'looks', say: 'An AI made this screen. It looks finished.', at: { 30: 4 }, draw(t, p) { screen(p, 116, 1, 1); const s = ramp(t, 0.1, 0.8); p.at(mix(130, 268, s), 60 + s * 200); } },
    { id: 'scan', say: 'My check compares each part with the design system.', at: { 30: 5 }, draw(t, p) {
      screen(p, 22, 1, 1); const y = mix(38, 300, ramp(t, 0.05, 0.75)); p.path(`M14 ${y}H198`, { line: 'var(--ink)', w: 2.5 }); [[189, 'Field off the grid'], [273, 'Wrong colour'], [286, 'Wrong corner']].forEach(([at, l], i) => { const o = ramp(y, at as number, (at as number) + 10); p.box(222, 96 + i * 52, 162, 42, { o, line: 'var(--kumkum)' }); p.text(236, 122 + i * 52, l as string, 15.5, { o }); }); p.at(198, y);
    } },
    { id: 'fix', say: 'It marks the exact spot and can fix it.', at: { 30: 4 }, draw(t, p) { const f = ramp(t, 0.25, 0.7); screen(p, 22, 1 - f, 1); ['Field', 'Colour', 'Corner'].forEach((l, i) => check(p, 90 + i * 56, `${l} fixed`, ramp(t, 0.3 + i * 0.12, 0.45 + i * 0.12), true)); p.at(mix(180, 48, f), mix(188, 273, f)); } },
    { id: 'delete', say: 'Then I deleted the Send button. The score stayed perfect.', at: { 30: 6 }, draw(t, p) { const g = ramp(t, 0.15, 0.35); screen(p, 22, 0, 1 - g); p.box(40, 256, 132, 34, { o: g, fill: 'none', line: 'var(--ink-2)', dash: '5 5', r: 5 }); p.text(222, 84, 'Design system', 16, { fill: 'var(--ink-2)' }); p.text(222, 126, '100%', 40, { bold: true }); p.at(106, 273); } },
    { id: 'task', say: 'So I added a second question. Can someone finish the task?', at: { 30: 5 }, draw(t, p) { screen(p, 22, 0, 0); p.box(40, 256, 132, 34, { fill: 'none', line: 'var(--ink-2)', dash: '5 5', r: 5 }); check(p, 96, 'Follows rules', 1, true); check(p, 154, 'Can send money', ramp(t, 0.3, 0.5), false); p.at(mix(106, 210, ramp(t, 0.15, 0.5)), mix(273, 176, ramp(t, 0.15, 0.5))); } },
    { id: 'result', say: 'Errors fell from 137 to 39 on average. Over 1,000 designers used the plugin.', at: { 30: 6 }, draw(t, p) { const b = ramp(t, 0.15, 0.45), w = mix(352, 352 * 39 / 137, b); p.box(24, 66, 352, 76, { fill: 'var(--line)' }); p.text(42, 116, '137 errors', 32, { bold: true }); p.box(24, 156, w, 76, { fill: 'var(--haldi)' }); p.text(42, 206, `${Math.round(mix(137, 39, b))}`, 32, { bold: true, fill: 'var(--sheet-ink)' }); p.text(24, 268, 'on average, in the apps we checked', 17, { fill: 'var(--ink-2)' }); p.at(24 + w, 194); } },
  ],
};

const doc = (p: Pen, x: number, y: number, label: string, o = 1, off = false) => { p.box(x, y, 118, 52, { o: off ? 0.35 * o : o, line: 'var(--ink)', dash: off ? '5 5' : '' }); p.text(x + 12, y + 22, label, 14.5, { o: off ? 0.5 * o : o, bold: true, strike: off }); p.lines(x + 12, y + 33, [88, 60], 0.35 * o); };
const LIQUIDITY: Film = {
  title: 'Liquidity Co-Pilot', cuts: [30],
  scenes: [
    { id: 'years', say: 'A loan agreement gets changed for years. Which version counts?', at: { 30: 5 }, draw(t, p) { ['Agreement', 'Amendment 1', 'Amendment 2', 'Amendment 3'].forEach((l, i) => { const o = ramp(t, 0.02 + i * 0.13, 0.16 + i * 0.13); doc(p, 40 + i * 66, 46 + i * 64 - (1 - o) * 14, l, o); if (o > 0.3) p.at(158 + i * 66, 60 + i * 64); }); } },
    { id: 'fill', say: 'First try: fill in every answer. It was fast, and nobody trusted it.', at: { 30: 5 }, draw(t, p) { for (let i = 0; i < 6; i++) { const y = 46 + i * 42, o = ramp(t, 0.05 + i * 0.05, 0.1 + i * 0.05); p.box(60, y, 280, 34, { line: 'var(--line)' }); p.lines(74, y + 15, [90]); p.box(236, y + 8, 88 * o, 18, { fill: 'var(--ink)', o }); } const g = ramp(t, 0.6, 0.75); p.text(200, 184, 'Why?', 74, { o: g, bold: true, mid: true }); p.at(mix(324, 282, g), mix(63 + Math.min(5, Math.floor(t * 12)) * 42, 128, g)); } },
    { id: 'all', say: 'Second try: show all the evidence. Then nobody could find the answer.', at: { 30: 5 }, draw(t, p) { for (let i = 0; i < 24; i++) { const o = ramp(t, 0.02 + i * 0.018, 0.08 + i * 0.018); p.box(22 + (i % 6) * 60, 40 + Math.floor(i / 6) * 66, 54, 58, { o, line: 'var(--ink-2)', w: 1 }); p.lines(28 + (i % 6) * 60, 52 + Math.floor(i / 6) * 66, [42, 32, 40, 24], 0.6 * o); } const s = t * 13; p.at(200 + Math.sin(s) * 150, 165 + Math.cos(s * 1.4) * 105); } },
    { id: 'one', say: 'What worked: one answer, with its proof one press away.', at: { 30: 5 }, draw(t, p) { const o = ramp(t, 0.45, 0.7); p.box(60, 60, 280, 92, { line: 'var(--ink)', r: 8 }); p.text(80, 90, 'Payment period', 16, { fill: 'var(--ink-2)' }); p.text(80, 130, '15 business days', 28, { bold: true }); p.box(60, 160, 280, 116 * o, { o, line: 'var(--ink)', r: 8 }); p.box(78, 184, 244, 28, { o, fill: 'var(--haldi)' }); p.lines(86, 191, [220, 150], o, 'var(--sheet-ink)'); p.text(80, 250, 'Amendment 1, clause 2', 16, { o }); p.at(318, mix(200, 82, ramp(t, 0.15, 0.4))); } },
    { id: 'off', say: 'Switch an amendment off, and the answer changes with it.', at: { 30: 5 }, draw(t, p) { const off = t > 0.45; doc(p, 24, 70, 'Agreement'); doc(p, 24, 158, 'Amendment 1', 1, off); p.box(196, 92, 182, 96, { line: 'var(--ink)', r: 8 }); p.text(212, 120, 'Payment period', 15, { fill: 'var(--ink-2)' }); p.text(212, 158, off ? '30 days' : '15 days', 30, { bold: true }); p.link(142, off ? 96 : 184, 196, 140); p.at(off ? mix(130, 142, ramp(t, 0.5, 0.7)) : 130, off ? mix(172, 96, ramp(t, 0.5, 0.7)) : mix(250, 172, ramp(t, 0.1, 0.4))); } },
    { id: 'result', say: '218 minutes became 37 for one loan facility.', at: { 30: 5 }, draw(t, p) { const b = ramp(t, 0.15, 0.5), w = mix(352, 352 * 37 / 218, b); p.box(24, 66, 352, 76, { fill: 'var(--line)' }); p.text(42, 116, '218 minutes', 32, { bold: true }); p.box(24, 156, w, 76, { fill: 'var(--haldi)' }); p.text(b > 0.4 ? 24 + w + 14 : 42, 206, `${Math.round(mix(218, 37, b))}`, 32, { bold: true, fill: b > 0.4 ? 'var(--ink)' : 'var(--sheet-ink)' }); p.text(24, 268, 'The result belongs to a team of eleven', 17, { fill: 'var(--ink-2)' }); p.at(24 + w, 194); } },
  ],
};

export const FILMS: Record<string, Film> = { 'golden-datasets': GOLDEN, 'design-system-checks': LINTER, 'liquidity-co-pilot': LIQUIDITY };
export const FRAME = [W, 320] as const;

export const scenesIn = (film: Film, cut: Cut) => film.scenes.filter((s) => s.at[cut]).map((s) => ({ ...s, len: s.at[cut]! }));
/** The scene playing at `time`, and how far through it is. */
export function frameAt(film: Film, cut: Cut, time: number) {
  const list = scenesIn(film, cut); let start = 0;
  for (const [i, s] of list.entries()) { if (time < start + s.len || i === list.length - 1) return { i, scene: s, start, k: clamp((time - start) / s.len) }; start += s.len; }
  throw new Error('A film needs a scene');
}
export function drawAt(film: Film, cut: Cut, time: number) {
  const f = frameAt(film, cut, time), p = new Pen(); f.scene.draw(f.k, p);
  return { svg: `${p.out}<circle class="film-mark" cx="${p.mark[0].toFixed(1)}" cy="${p.mark[1].toFixed(1)}" r="9"/>`, say: f.scene.say, i: f.i };
}
export type { Cut };
