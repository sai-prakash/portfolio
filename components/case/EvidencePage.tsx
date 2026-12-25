import { useState } from 'react';
import './evidence-page.css';

// PDF points measured from the top left of the two 460 × 550 extracts.
// Keep page pixels and targets in one coordinate system during zoom.
const bounds: Record<string, [number, number, number, number, string]> = {
  pay30: [208.89, 250.31, 40.08, 17.34, 'Payment falls due within 30 days of receipt of a valid invoice.'],
  keep60: [328.71, 333.31, 40.08, 17.34, 'The supplier must keep each delivery record for 60 days.'],
  cap: [311.81, 167.31, 58.5, 17.34, 'Liability is limited to €2,000,000 per contract year.'],
  notice: [304.54, 250.31, 90.61, 17.34, 'Renewal requires reasonable notice. No number is specified.'],
};

export default function EvidencePage({ page, cite, canCorrect, correct }: {
  page: 4 | 5; cite?: string; canCorrect: boolean; correct: () => void;
}) {
  const [full, setFull] = useState(false);
  const [x, y, width, height, label] = bounds[cite ?? ''] ?? bounds.keep60;
  const payment = page === 4;
  const top = payment ? 215 : 131;
  const visible = full ? 550 : 188;
  return (
    <div className="pf-source">
      <div className="pf-toolbar">
        <strong>Section {page} · {payment ? 'Payment and records' : 'Liability and renewal'}</strong>
        <button type="button" className="cbtn" onClick={() => setFull(v => !v)}>
          {full ? 'Focus on clauses' : 'Full extract'}
        </button>
      </div>
      <div className="pf-window" style={{ aspectRatio: '460 / ' + visible }}>
        <div className="pf-paper" style={{ top: full ? 0 : -100 * top / visible + '%' }}>
          <svg viewBox="0 0 460 550" role="img" aria-label={'Highlighted evidence. ' + label}>
            <image href={'/viewer-study/page' + (page - 4) + '.png'} width="460" height="550" />
            <rect className="pf-highlight" x={x - 2} y={y} width={width + 4} height={height} rx="2" />
          </svg>
          {canCorrect && <button className="wb-pick pf-select" type="button" onClick={correct}
            aria-label="Use clause 4.2. Payment is due within 30 days of receipt of a valid invoice." />}
        </div>
      </div>
      <p className="pf-caption" aria-live="polite">{label}</p>
    </div>
  );
}
