'use client';
import { track } from '@/lib/visits';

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
