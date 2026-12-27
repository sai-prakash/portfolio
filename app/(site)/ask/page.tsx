import { pageMetadata } from '@/lib/page-metadata';
import AskHome from '@/components/ask/AskHome';
import { sentences, type Passage } from '@/lib/ask/find';
import { STARTS } from '@/lib/ask/starts';
import { pageOf, placeOf } from '@/lib/ask/places';
import index from '@/public/search-index.json';

export const metadata = pageMetadata('/ask', 'Ask my work anything: Sai Prakash', 'Ask a question and get an answer in my own sentences from this site, or a plain “I don’t know”.');

const passages = index as Passage[];
/* Only the length of each sentence and where it belongs. The words load when someone starts to read. */
const blocks = passages.flatMap((p, n) => sentences(p.text).map((s) => [s.length, n] as [number, number]));
const said = passages.flatMap((p) => sentences(p.text));

export default function Ask() {
  return <div className="wrap page-end"><AskHome blocks={blocks} starts={STARTS.map((s) => said.indexOf(s))} groups={passages.map((p) => ({ place: placeOf(p), page: pageOf(p) }))} intro={<>
    <h1 className="ask-title" id="ask">Ask my work anything</h1>
    <p className="ask-role">It answers with my own sentences, or says it doesn’t know.</p>
  </>} /></div>;
}
