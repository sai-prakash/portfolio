import { notFound } from 'next/navigation';
import Home, { type Look } from '@/components/home/Home';

// Openings to compare on a preview. This folder goes away once one is chosen.
export const metadata = { title: 'Try an opening', robots: { index: false, follow: false } };
export const dynamicParams = false;
export const generateStaticParams = () => [{ look: 'kinetic' }, { look: 'paper' }, { look: 'slats' }, { look: 'open' }, { look: 'xray' }];
export default async function Try({ params }: { params: Promise<{ look: string }> }) {
  const { look } = await params; if (!['kinetic', 'paper', 'slats', 'open', 'xray'].includes(look)) notFound();
  return <Home look={look as Look} />;
}
