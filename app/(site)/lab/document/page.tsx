import type { Metadata } from 'next';
import HeroFrame from '@/components/lab/HeroFrame';
import DocumentHero from '@/components/lab/DocumentHero';

export const metadata: Metadata = { title: 'Opening study', robots: { index: false, follow: false }, alternates: { canonical: '/lab/document' } };
export default function Page() { return <HeroFrame><DocumentHero /></HeroFrame>; }
