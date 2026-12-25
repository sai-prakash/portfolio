'use client';
import { useState } from 'react';
export default function CopyButton({ text, label = 'Copy' }: { text: string; label?: string }) {
  const [done, setDone] = useState<'' | 'Copied' | 'Couldn’t copy'>('');
  return (
    <button type="button" className="btn ghost small" onClick={async () => { try { await navigator.clipboard.writeText(text); setDone('Copied'); } catch { setDone('Couldn’t copy'); } setTimeout(() => setDone(''), 1800); }}>
      {/* Every wording takes the same space, so nothing beside the button moves. */}
      <span className="copy-says"><span aria-hidden={done ? true : undefined} style={{ visibility: done ? 'hidden' : undefined }}>{label}</span><span aria-live="polite">{done}</span></span>
    </button>
  );
}
