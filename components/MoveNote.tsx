'use client';
import { useEffect, useState } from 'react';
import { moveNote, regionOf, type Region } from '@/lib/region';

/** Where I would move, and what I need, in the visitor's terms. Without JavaScript it names every place. */
export default function MoveNote() {
  const [region, setRegion] = useState<Region | null>(null);
  useEffect(() => { setRegion(regionOf(location.search, Intl.DateTimeFormat().resolvedOptions().timeZone)); }, []);
  return <>{moveNote(region)}</>;
}
