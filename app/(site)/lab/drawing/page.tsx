import type { Metadata } from 'next';
import HeroFrame from '@/components/lab/HeroFrame';
import DrawingHero from '@/components/lab/DrawingHero';

export const metadata: Metadata = { title: 'Opening study', robots: { index: false, follow: false }, alternates: { canonical: '/lab/drawing' } };
export default function Page() { return <HeroFrame><DrawingHero /></HeroFrame>; }
