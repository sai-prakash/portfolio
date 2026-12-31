/* Shapes a kolam can take. Each belongs to a part of the site, so the drawing relates to what held someone. '#' is a dot. */
export type Form = { name: string; for: string[]; why: string; rows: string[] };
const from = (f: (x: number, y: number, d: number) => boolean) => Array.from({ length: 11 }, (_, r) => Array.from({ length: 11 }, (_, c) => (f(c - 5, r - 5, Math.hypot(c - 5, r - 5)) ? '#' : '.')).join(''));
const F = (name: string, places: string, why: string, rows: string[] | string): Form => ({ name, for: places.split(' '), why, rows: typeof rows === 'string' ? rows.trim().split(/\s+/) : rows });
export const FORMS: Form[] = [
  F('lamp', 'me talk', 'lit at the door to say hello', '.....#..... ....###.... ....###.... ##...#...## .#########. ..#######.. ...#####... .....#..... ...#####...'),
  F('lotus', 'me', 'it opens from the middle, as an introduction does', '.....#..... ..#.###.#.. .#########. ##.#####.## ########### .#########. ...#####...'),
  F('star', 'me quote ask', 'one point of light to begin from', from((x, y) => (Math.abs(x) + 1) * (Math.abs(y) + 1) <= 7)),
  F('eye', 'datasets', 'for looking at the page before believing the answer', '.....#..... ...#####... .###.#.###. ########### .###.#.###. ...#####... .....#.....'),
  F('lens', 'datasets', 'for looking closely at one clause', '...#####... ..###.###.. .###...###. .##..#..##. .##.###.##. .###.#.###. ..#######.. ...#####... .....#..... .....#..... ....###....'),
  F('seed', 'datasets me', 'one true answer that others grow from', from((x, y) => Math.abs(x) * 1.3 + Math.abs(y) <= 5 && !(Math.abs(x) === 1 && Math.abs(y) === 2))),
  F('bell', 'quote talk', 'for the words someone said out loud', '.....#..... ....###.... ...#####... ...#####... ..#######.. ..##.#.##.. .#########. .....#..... ....###....'),
  F('peacock', 'quote', 'for praise, fanned out', '...#.#.#... .#########. ########### ##.#.#.#.## .#########. ..#######.. ....###.... .....#..... ....###....'),
  F('bridge', 'checks', 'two sides that now share one list', '####...#### ####...#### ##.#####.## ...##.##... ##.#####.## ####...#### ####...####'),
  F('butterfly', 'checks me', 'two halves that match', '##.......## ###..#..### ####.#.#### .#########. ..#######.. .#########. ####.#.#### .##..#..##.'),
  F('knot', 'checks loans', 'many rules, tied once', from((x, y) => Math.abs(x) <= 4 && Math.abs(y) <= 4 && !(Math.abs(x) === 2 && Math.abs(y) === 2) && !(Math.abs(x) === 4 && Math.abs(y) === 4))),
  F('wheel', 'tyres', 'for the tyre dealers, who needed fewer spokes', from((x, y, d) => (d >= 3.3 && d <= 5) || x === 0 || y === 0)),
  F('flower', 'tyres quote', 'what was left when the extra was cut away', from((x, y) => x === 0 && y === 0 || [[3, 0], [-3, 0], [0, 3], [0, -3]].some(([a, b]) => Math.hypot(x - a, y - b) <= 2.1 && !(x === a && y === b)))),
  F('tortoise', 'tyres loans', 'slow forms, made quick', '.....#..... ##.#####.## .#########. ..###.###.. ..#.###.#.. ..###.###.. .#########. ##.#####.## .....#.....'),
  F('scales', 'loans', 'for weighing one amendment against another', '.....#..... ...#####... .....#..... ########### .#...#...#. ###..#..### .#...#...#. .....#..... ....###.... ..#######..'),
  F('tree', 'loans checks', 'for changes that branch from one agreement', '.....#..... ...#####... ..#######.. .####.####. ########### ##..###..## .....#..... .....#..... ...#####...'),
  F('steps', 'loans datasets', 'one step at a time, to the top', '.....#..... ....###.... ....#.#.... ...#####... ...#.#.#... ..#######.. ..#.#.#.#.. .#########. ###########'),
  F('gate', 'fuel', 'where a delivery is signed for', '...#####... ..#######.. .####.####. .##.....##. .##.....##. .##.....##. .##.....##. ####...####'),
  F('balance', 'fuel', 'for weighing two accounts of one delivery', '.....#..... ...#####... .....#..... ########### .#...#...#. ###..#..### .#...#...#. .....#..... ....###.... ..#######..'),
  F('cartwheel', 'fuel', 'for the tanker that has to arrive', from((x, y, d) => (d >= 3.3 && d <= 5) || x === 0 || y === 0)),
  F('door', 'talk ask', 'left open, for a conversation', '...#####... ..#######.. .####.####. .##.....##. .##.....##. .##.....##. .##.....##. ####...####'),
  F('anklet', 'talk quote', 'it rings when someone arrives', from((x, y, d) => d >= 2.9 && d <= 5)),
];
