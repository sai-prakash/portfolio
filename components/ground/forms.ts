/* Shapes a kolam can take. Each belongs to one project, so the drawing says something about it. '#' is a dot. */
export type Form = { name: string; for: string; why: string; rows: string[] };
const from = (f: (x: number, y: number, d: number) => boolean) => Array.from({ length: 11 }, (_, r) => Array.from({ length: 11 }, (_, c) => (f(c - 5, r - 5, Math.hypot(c - 5, r - 5)) ? '#' : '.')).join(''));
const F = (name: string, place: string, why: string, rows: string[] | string): Form => ({ name, for: place, why, rows: typeof rows === 'string' ? rows.trim().split(/\s+/) : rows });
export const FORMS: Form[] = [
  F('eye', 'golden-datasets', 'for looking at the page before believing the answer', '.....#..... ...#####... .###.#.###. ########### .###.#.###. ...#####... .....#.....'),
  F('lens', 'golden-datasets', 'for looking closely at one clause', '...#####... ..###.###.. .###...###. .##..#..##. .##.###.##. .###.#.###. ..#######.. ...#####... .....#..... .....#..... ....###....'),
  F('seed', 'golden-datasets', 'one true answer that others grow from', from((x, y) => Math.abs(x) * 1.3 + Math.abs(y) <= 5 && !(Math.abs(x) === 1 && Math.abs(y) === 2))),
  F('bridge', 'design-system-checks', 'two sides that now share one list', '####...#### ####...#### ##.#####.## ...##.##... ##.#####.## ####...#### ####...####'),
  F('butterfly', 'design-system-checks', 'two halves that match', '##.......## ###..#..### ####.#.#### .#########. ..#######.. .#########. ####.#.#### .##..#..##.'),
  F('knot', 'design-system-checks', 'many rules, tied once', from((x, y) => Math.abs(x) <= 4 && Math.abs(y) <= 4 && !(Math.abs(x) === 2 && Math.abs(y) === 2) && !(Math.abs(x) === 4 && Math.abs(y) === 4))),
  F('wheel', 'fuel-delivery', 'for the tanker that has to arrive', from((x, y, d) => (d >= 3.3 && d <= 5) || x === 0 || y === 0)),
  F('scales', 'fuel-delivery', 'for weighing two accounts of one delivery', '.....#..... ...#####... .....#..... ########### .#...#...#. ###..#..### .#...#...#. .....#..... ....###.... ..#######..'),
  F('door', 'fuel-delivery', 'where a delivery is signed for', '...#####... ..#######.. .####.####. .##.....##. .##.....##. .##.....##. .##.....##. ####...####'),
];
