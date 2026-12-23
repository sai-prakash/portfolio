'use client';
import { track } from '@vercel/analytics';

export default function PrintButton() {
  return (
    <button
      type="button"
      className="btn ghost"
      onClick={() => {
        try { track('cv_print'); } catch {}
        window.print();
      }}
    >
      Print CV
    </button>
  );
}
