/* Two ways for a page to find five tyres. The catalogue is made up and the same every time.
   Both ways put the same rows on the screen. What differs is how much has to travel first. */
export type Tyre = { code: string; name: string; size: string; vehicle: string; price: number; stock: number[] };
export type Row = Pick<Tyre, 'code' | 'name' | 'size' | 'vehicle'>;
export type Reply = { rows: number; bytes: number; shown: Row[] };

export const SHOWN = 5;
export const SPEEDS = { slow: 1_000_000, fast: 50_000_000 } as const;
const DEPOTS = 40;
const NAMES = ['Heron', 'Kestrel', 'Marram', 'Skerry', 'Tarn', 'Fell', 'Plover', 'Birch', 'Gorse', 'Wren'];

export const CATALOGUE: Tyre[] = Array.from({ length: 8_000 }, (_, i) => {
  const rim = 13 + (Math.floor(i / 800) % 10);
  const size = `${155 + (Math.floor(i / 50) % 16) * 10}/${50 + (Math.floor(i / 10) % 5) * 5} R${rim}`;
  return {
    code: `T${String(i + 1).padStart(5, '0')}`, name: NAMES[i % 10], size,
    vehicle: rim > 19 ? 'Truck and bus' : rim > 16 ? 'Van' : 'Car',
    price: 40 + ((i * 37) % 260), stock: Array.from({ length: DEPOTS }, (_, d) => (i * 7 + d * 13) % 90),
  };
});

const row = ({ code, name, size, vehicle }: Tyre): Row => ({ code, name, size, vehicle });
const matches = (t: Tyre, search: string) => search.toLowerCase().split(/\s+/).every((word) => `${t.name} ${t.size} ${t.code}`.toLowerCase().includes(word));
const weigh = (sent: unknown) => JSON.stringify(sent).length;
let everythingWeighs = 0;

/** The server sends the whole catalogue. The page throws most of it away. */
export function getEverything(search: string): Reply {
  const sent = CATALOGUE;
  const shown = sent.filter((t) => matches(t, search)).slice(0, SHOWN).map(row);
  everythingWeighs ||= weigh(sent);
  return { rows: sent.length, bytes: everythingWeighs, shown };
}

/** The search travels to the server. Only the rows and columns on the screen come back. */
export function askForMatches(search: string): Reply {
  const sent: Row[] = [];
  for (const t of CATALOGUE) {
    if (matches(t, search)) sent.push(row(t));
    if (sent.length === SHOWN) break;
  }
  return { rows: sent.length, bytes: weigh(sent), shown: sent };
}

/** One trip to the server and back, plus the time to carry the reply. */
export function seconds(bytes: number, speed: keyof typeof SPEEDS) {
  return 0.2 + (bytes * 8) / SPEEDS[speed];
}
