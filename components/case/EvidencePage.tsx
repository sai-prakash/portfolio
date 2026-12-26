import { useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { selectWords, toPage, type Point, type Mode } from '@/lib/pdf-selection';
import './evidence-page.css';

// PDF points measured from the top left of the two 460 × 550 extracts.
// Keep page pixels and targets in one coordinate system during zoom.
const bounds: Record<string, [number, number, number, number, string]> = {
  pay30: [208.89, 250.31, 40.08, 17.34, 'Payment falls due within 30 days of receipt of a valid invoice.'],
  keep60: [328.71, 333.31, 40.08, 17.34, 'The supplier must keep each delivery record for 60 days.'],
  cap: [311.81, 167.31, 58.5, 17.34, 'Liability is limited to €2,000,000 per contract year.'],
  notice: [304.54, 250.31, 90.61, 17.34, 'Renewal requires reasonable notice. No number is specified.'],
};

export default function EvidencePage({ page, cite, canCorrect, correct, children }: {
  page: 4 | 5; cite?: string; canCorrect: boolean; correct: (value: string) => void; children?: ReactNode;
}) {
  const [mode, setMode] = useState<Mode>('text');
  const [selection, setSelection] = useState<ReturnType<typeof selectWords> | null>(null);
  const drag = useRef<{ id: number; from: Point } | null>(null);
  const point = (event: PointerEvent<HTMLDivElement>) =>
    toPage(event.clientX, event.clientY, event.currentTarget.getBoundingClientRect());
  function cancel() { drag.current = null; setSelection(null); }
  function start(event: PointerEvent<HTMLDivElement>) {
    if (!canCorrect || !event.isPrimary || event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    const from = point(event);
    drag.current = { id: event.pointerId, from };
    setSelection(selectWords(mode, from, from));
  }
  function move(event: PointerEvent<HTMLDivElement>) {
    if (drag.current?.id === event.pointerId) setSelection(selectWords(mode, drag.current.from, point(event)));
  }
  const [full, setFull] = useState(false);
  const [x, y, width, height, label] = bounds[cite ?? ''] ?? bounds.keep60;
  const payment = page === 4;
  const top = payment ? 215 : 131;
  const visible = full ? 550 : 243;
  // The close view trims the page margins, so the text is larger on a phone.
  const left = full ? 0 : 26, wide = full ? 460 : 408;
  return (
    <div className="pf-source" onKeyDown={e => { if (e.key === 'Escape') cancel(); }}>
      <div className="pf-tools">
        {canCorrect && <div className="pf-modes" role="group" aria-label="Select evidence">
          {(['text','box'] as const).map(tool => <button key={tool} type="button" className="cbtn"
            aria-pressed={mode === tool} onClick={() => { cancel(); setMode(tool); }}>
            {tool === 'text' ? 'Select text' : 'Draw a box'}
          </button>)}
        </div>}
        <div className="pf-views"><button type="button" className="pf-view" aria-pressed={full} onClick={() => { cancel(); setFull(v => !v); }}>Whole page</button>
        {children}</div>
      </div>
      <div className="pf-window" style={{ aspectRatio: wide + ' / ' + visible }}>
        <div className="pf-paper" data-tool={canCorrect ? mode : undefined}
          onPointerDown={start} onPointerMove={move}
          onPointerUp={event => { if (drag.current?.id === event.pointerId) { move(event); drag.current = null; } }}
          onLostPointerCapture={event => { if (drag.current?.id === event.pointerId) cancel(); }}
          onPointerCancel={cancel} style={{ width: 46000 / wide + '%', left: -100 * left / wide + '%', top: full ? 0 : -100 * top / visible + '%' }}>
          <svg viewBox="0 0 460 550" role="img" aria-label={'Highlighted evidence. ' + label}>
            <image href={'/viewer-study/page' + (page - 4) + '.png'} width="460" height="550" />
            <rect className="pf-highlight" x={x - 2} y={y} width={width + 4} height={height} rx="2" />
            {canCorrect && selection?.picked.map(([l,t,r,b]) =>
              <rect key={l + '-' + t} className="pf-word" x={l} y={t} width={r-l} height={b-t} />)}
            {canCorrect && selection?.box && <rect {...selection.box} className="pf-box" />}
          </svg>
        </div>
      </div>
      <p className="pf-caption" role="status">
        {canCorrect && selection ? selection.value === '30 days'
          ? 'Payment term · 30 days · Clause 4.2'
          : selection.value === '60 days' ? '60 days is for keeping records. When is payment due?'
          : 'Select one duration, including the number.' : label}
      </p>
      {canCorrect && <div className="pf-tools">
        {(!selection || selection.value === '30 days') && <button type="button" className={selection ? 'cbtn solid wb-pick' : 'cbtn wb-pick'}
          onClick={() => correct(selection?.value ?? '30 days')}>
          {selection ? 'Use 30 days' : 'Use clause 4.2 instead'}
        </button>}
        {selection && <button className="pf-view" type="button" onClick={cancel}>Clear selection</button>}
      </div>}
    </div>
  );
}
