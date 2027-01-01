'use client';
import { useEffect, useState, type ComponentType } from 'react';

const OPEN = 'eyes:open';
/** Only ever called by a press on a button that says what happens next. */
export const openEyes = () => dispatchEvent(new Event(OPEN));
/** Loads nothing until someone asks for the experiment. */
export default function EyesSlot() {
  const [Eyes, set] = useState<ComponentType<{ done: () => void }> | null>(null);
  useEffect(() => { const go = () => { import('./Eyes').then((m) => set(() => m.default)).catch(() => {}); }; addEventListener(OPEN, go); return () => removeEventListener(OPEN, go); }, []);
  return Eyes ? <Eyes done={() => set(null)} /> : null;
}
