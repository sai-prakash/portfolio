import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import BenchStill from '@/components/lab/BenchStill';
import ChartStill from '@/components/lab/ChartStill';
import Thread from '@/components/lab/Thread';
import '@/app/(site)/engineering.css';
import '@/components/lab/lab.css';
import '@/components/lab/still.css';

export const metadata: Metadata = { title: 'Composition study', robots: { index: false, follow: false } };
/* Four stills: each instrument as someone finds it, and after the discovery. Same words around both, so only the object differs. */
const STILLS = {
  chart: { found: false, say: 'This chart is hiding something.' }, 'chart-found': { found: true, say: 'The prices were right. The chart was wrong.' },
  workbench: { found: false, say: 'One of these answers is wrong.' }, 'workbench-found': { found: true, say: '60 days was a real number. It answered the wrong question.' },
} as const;
export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(STILLS).map((which) => ({ which }));

export default async function Page({ params }: { params: Promise<{ which: string }> }) {
  const { which } = await params, still = STILLS[which as keyof typeof STILLS]; if (!still) notFound(); const chart = which.startsWith('chart');
  return (
    <div className="still engineer" data-quiet="" data-kind={chart ? 'chart' : 'bench'}>
      <div className="still-words">
        <h1>I design and engineer software for complex decisions.</h1>
        <p>Staff Design Engineer at JPMorgan Chase. Previously SAP.</p>
        <div className="actions"><Link className="btn" href="/#work">Explore my work</Link><Link href="/cv">CV</Link><Link href="/hire">Contact</Link></div>
      </div>
      <figure className="still-object"><figcaption>{still.say}</figcaption>{chart ? <ChartStill found={still.found} /> : <><BenchStill found={still.found} /><Thread /></>}<p className="still-note">{chart ? 'A new experiment with made-up prices. The original dashboards belong to SAP.' : 'A reconstruction with a made-up agreement.'}</p></figure>
    </div>
  );
}
