import type { ReactNode } from 'react';

/* Hand-drawn lines mean "rebuilt for this site", never a screenshot. Ink for the idea, grey for the
   text you can skip, yellow only for evidence. */

/** A box with slightly uneven edges. */
export const box = (x: number, y: number, w: number, h: number, k = 2.4) =>
  `M${x} ${y + k}Q${x + w / 2} ${y - k} ${x + w} ${y + 1}Q${x + w + k} ${y + h / 2} ${x + w - 1} ${y + h}Q${x + w / 2} ${y + h + k} ${x + 1} ${y + h - 1}Q${x - k} ${y + h / 2} ${x} ${y + k}Z`;
/** Lines of text you don't need to read. */
export const words = (x: number, rows: [number, number][]) => rows.map(([y, w]) => `M${x} ${y}h${w}`).join('');

const cells = [0, 1, 2, 3].flatMap((c) => [0, 1, 2].map((r) => [26 + c * 74, 28 + r * 64] as const));

const ART: Record<string, { label: string; draw: ReactNode; view?: string }> = {
  fill: {
    label: 'A form with every answer already filled in',
    draw: <>
      <path className="sk-text" d={words(34, [[48, 70], [84, 88], [120, 62], [156, 82], [192, 66]])} />
      <path className="sk-soft" d="M166 34h138v26H166zM166 70h138v26H166zM166 106h138v26H166zM166 142h138v26H166zM166 178h138v26H166z" />
      <path className="sk-line" d="m178 47 5 5 9-11M178 83l5 5 9-11M178 119l5 5 9-11M178 155l5 5 9-11M178 191l5 5 9-11" />
    </>,
  },
  all: {
    label: 'A screen crowded with twelve cards of evidence',
    draw: <>
      <path className="sk-line thin" d={cells.map(([x, y]) => `M${x} ${y}h64v54h-64z`).join('')} />
      <path className="sk-text thin" d={cells.map(([x, y]) => words(x + 9, [[y + 12, 46], [y + 22, 37], [y + 32, 47], [y + 42, 29]])).join('')} />
    </>,
  },
  delivery: {
    label: 'Five phones in a row, joined to one timeline, with one phone marked as next',
    draw: <>
      <path className="sk-mark" d="M150 34h40v66h-40z" />
      <path className="sk-line" d={[26, 88, 150, 212, 274].map((x) => box(x, 34, 40, 66, 1.4)).join('')} />
      <path className="sk-text" d={[26, 88, 150, 212, 274].map((x) => words(x + 9, [[52, 22], [64, 16]])).join('')} />
      <path className="sk-trace" d="M46 104C50 150 90 172 160 172M108 104C112 146 140 168 164 170M170 104V168M232 104C228 146 200 168 176 170M294 104C290 150 250 172 180 172" />
      <path className="sk-line" d="M40 186H300" /><circle className="sk-dot" cx="80" cy="186" r="4.5" /><circle className="sk-dot" cx="125" cy="186" r="4.5" /><circle className="sk-dot" cx="170" cy="186" r="4.5" />
    </>,
  },
  tyres: {
    label: 'A long list of tyres with a dashed line to the one row that was needed',
    draw: <>
      <path className="sk-text" d={words(26, Array.from({ length: 12 }, (_, i) => [34 + i * 16, 60 + ((i * 29) % 46)]))} />
      <path className="sk-mark" d="M20 106h118v24H20z" /><path className="sk-text dark" d={words(28, [[118, 84]])} />
      <path className="sk-trace" d="M142 118c34 0 30-8 62-8" /><circle className="sk-dot" cx="208" cy="110" r="4.5" />
      <path className="sk-line" d={box(214, 74, 98, 72)} /><path className="sk-text dark" d={words(228, [[100, 66], [120, 44]])} />
    </>,
  },
  themes: {
    label: 'One theme moving through four systems in a row',
    draw: <>
      {[24, 98, 172, 246].map((x) => <path key={x} className="sk-line" d={box(x, 70, 62, 84)} />)}
      <path className="sk-mark" d="M24 70h62v20H24zM98 70h62v20H98zM172 70h62v20h-62zM246 70h62v20h-62z" />
      <path className="sk-text" d={[24, 98, 172, 246].map((x) => words(x + 10, [[108, 40], [124, 28]])).join('')} />
      <path className="sk-trace" d="M55 166c0 34 222 34 222 0" /><circle className="sk-dot" cx="55" cy="164" r="4.5" /><circle className="sk-dot" cx="277" cy="164" r="4.5" />
    </>,
  },
  library: {
    label: 'A wall of story cards with matching tags, two of them found by the same tag',
    draw: <>
      {[[26, 30], [128, 30], [230, 30], [26, 126], [128, 126], [230, 126]].map(([x, y]) => <path key={`${x}${y}`} className="sk-line" d={box(x, y, 84, 80)} />)}
      <path className="sk-text" d={[[26, 30], [128, 30], [230, 30], [26, 126], [128, 126], [230, 126]].map(([x, y]) => words(x + 12, [[y + 20, 56], [y + 36, 42]])).join('')} />
      <path className="sk-soft" d="M38 84h34v14H38zM242 84h34v14h-34zM140 180h34v14h-34zM242 180h34v14h-34z" />
      <path className="sk-mark" d="M140 84h34v14h-34zM38 180h34v14H38z" /><path className="sk-trace" d="M140 98L72 180" />
    </>,
  },
  prices: {
    label: 'A price line with one sudden drop, marked in yellow',
    draw: <>
      <path className="sk-mark" d="M196 40h22v156h-22z" />
      <path className="sk-line thin" d="M26 84l14-9 13 12 15-17 14 10 13-15 15 18 14-8 13 11 15-13 14 9 13-7 15 8 10 4 5 94 6-96 12-6 14 11 13-14 15 9 14-8 13 10 14-7" />
    </>,
  },
  short: {
    label: 'One short answer, joined by a dashed line to the clause it came from',
    draw: <>
      <text className="sk-small" x="32" y="62">Notice period</text>
      <text className="sk-big" x="32" y="92">10 days</text>
      <path className="sk-text" d={words(196, [[46, 104], [64, 88], [82, 108], [100, 74], [168, 106], [186, 82], [204, 100]])} />
      <path className="sk-mark" d="M190 120h118v28H190z" />
      <text className="sk-on" x="200" y="139">10 days</text>
      <path className="sk-trace" d="M66 104C66 146 120 134 184 134" /><circle className="sk-dot" cx="187" cy="134" r="4.5" />
    </>,
  },
  kpi: {
    label: 'A dashboard of charts',
    draw: <>
      <path className="sk-soft" d="M34 142h30v62H34zM76 110h30v94H76zM118 126h30v78h-30z" />
      <path className="sk-line" d="M26 204h130" /><path className="sk-line fat" d="M286 128a42 42 0 1 1-24-38" />
      <text className="sk-big" x="32" y="66">This week</text><path className="sk-text" d={words(188, [[46, 110], [62, 84]])} />
    </>,
  },
  map: {
    label: 'A map with pins beside a list of shops',
    draw: <>
      <path className="sk-road" d="M22 176C62 96 96 190 128 120s46-46 52-92" />
      <g className="sk-pins"><circle cx="58" cy="138" r="7" /><circle cx="118" cy="138" r="7" /><circle cx="158" cy="72" r="7" /></g>
      <path className="sk-line thin" d="M196 12v216" /><path className="sk-text" d={words(214, [[44, 92], [60, 60], [104, 84], [120, 66], [164, 96], [180, 54]])} />
    </>,
  },
  timeline: {
    label: 'One timeline for the day, with the next visit marked',
    draw: <>
      <path className="sk-trace" d="M54 40v164" />
      <g className="sk-pins"><circle cx="54" cy="50" r="7" /><circle cx="54" cy="122" r="7" /><circle cx="54" cy="194" r="7" /></g>
      <path className="sk-mark" d="M78 96h230v52H78z" />
      <text className="sk-small" x="90" y="46">09:00</text><path className="sk-text" d={words(140, [[41, 130], [60, 88]])} />
      <text className="sk-on" x="90" y="118">11:30, next visit</text><path className="sk-text dark" d={words(91, [[134, 120]])} />
      <text className="sk-small" x="90" y="190">14:00</text><path className="sk-text" d={words(140, [[185, 112], [204, 142]])} />
    </>,
  },
  devices: {
    label: 'The same day planned on a tablet and carried on a phone', view: '18 22 304 192',
    draw: <>
      <path className="sk-line" d={box(20, 34, 196, 168)} /><path className="sk-line" d={box(244, 66, 74, 136)} />
      <path className="sk-trace" d="M44 58v120M260 88v94" />
      <path className="sk-mark" d="M60 104h134v28H60zM270 122h38v26h-38z" />
      <path className="sk-text" d={words(64, [[62, 100], [78, 74], [156, 112], [172, 66]]) + words(274, [[92, 28], [104, 20], [166, 30], [178, 18]])} />
    </>,
  },
  'golden-datasets': {
    label: 'Extracted values on the left, each tied to a passage on the page', view: '21 18 304 200',
    draw: <>
      <path className="sk-line" d="M22 30h118v180H22zM22 75h118M22 120h118M22 165h118" />
      <path className="sk-text" d={words(34, [[52, 62], [98, 80], [187, 54]])} /><text className="sk-on ink" x="34" y="148">30 days</text>
      <path className="sk-text" d={words(196, [[46, 108], [64, 86], [82, 100], [146, 74], [164, 106], [182, 90], [200, 62]])} />
      <path className="sk-mark" d="M190 98h118v28H190z" /><text className="sk-on" x="200" y="117">30 days</text>
      <path className="sk-trace" d="M96 142c38 0 42-30 86-30" /><circle className="sk-dot" cx="185" cy="112" r="4.5" />
    </>,
  },
  linter: {
    label: 'A screen with one button marked as breaking the design system', view: '32 18 304 204',
    draw: <>
      <path className="sk-line" d={box(34, 24, 136, 192)} />
      <path className="sk-soft" d="M52 58h100v28H52zM52 100h100v26H52z" /><path className="sk-text" d={words(54, [[42, 58], [146, 60]])} /><path className="sk-mark" d="M52 166h100v30H52z" />
      <path className="sk-trace" d="M156 181c30 0 26-24 54-24" /><circle className="sk-dot" cx="213" cy="157" r="4.5" />
      <text className="sk-small" x="226" y="136">Send button</text><text className="sk-on ink" x="226" y="162">Not a system</text><text className="sk-on ink" x="226" y="181">colour</text>
    </>,
  },
};

export default function Sketch({ name }: { name: string }) {
  const s = ART[name];
  if (!s) return null;
  return (
    <svg className="sketch" viewBox={s.view ?? '8 6 325 228'} role="img" aria-label={`Sketch: ${s.label}`}>
      {!s.view && <path className="sk-line" d={box(10, 10, 320, 220)} />}
      {s.draw}
    </svg>
  );
}
