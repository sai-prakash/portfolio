import { catchImage, ogImage } from '@/components/og';
import { shareCards } from '@/lib/page-metadata';

export const dynamic = 'force-static';
export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(shareCards).map(section => ({ section }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  if (!Object.hasOwn(shareCards, section)) return new Response(null, { status: 404 });
  if (section === 'catch') return catchImage();
  return ogImage(shareCards[section], 'Sai Prakash · ' + section.toUpperCase());
}
