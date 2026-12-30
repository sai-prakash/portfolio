/* The contact message, shortened for where a visitor is. It repeats what Sai has said about moving, sponsorship and
   notice. It makes no claim about visa rules anywhere. */
import { site } from './site.ts';

export type Region = 'eu' | 'uk' | 'gulf';
const GULF = /^Asia\/(Dubai|Riyadh|Kuwait|Qatar|Bahrain|Muscat)$/;
const UK = /^Europe\/(London|Belfast)$/;
const EU = /^(Europe\/(Amsterdam|Athens|Berlin|Bratislava|Brussels|Bucharest|Budapest|Busingen|Copenhagen|Dublin|Helsinki|Lisbon|Ljubljana|Luxembourg|Madrid|Malta|Paris|Prague|Riga|Rome|Sofia|Stockholm|Tallinn|Vienna|Vilnius|Warsaw|Zagreb|Mariehamn)|Asia\/(Nicosia|Famagusta)|Atlantic\/(Azores|Canary|Madeira)|Africa\/Ceuta)$/;

/** A link can say the place, such as /hire?to=uk. If it doesn't, the visitor's time zone is used. */
export function regionOf(search: string, zone: string): Region | null {
  const to = new URLSearchParams(search).get('to')?.toLowerCase();
  if (to === 'eu' || to === 'uk' || to === 'gulf') return to;
  return EU.test(zone) ? 'eu' : UK.test(zone) ? 'uk' : GULF.test(zone) ? 'gulf' : null;
}
const PLACE: Record<Region, string> = { eu: 'the EU', uk: 'the UK', gulf: 'the Gulf' };
export const moveNote = (r: Region | null) => `I’m open to moving to ${r ? PLACE[r] : 'the EU, UK or MENA'}. ${site.terms}`;
