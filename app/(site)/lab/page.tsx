import type { Metadata } from 'next';
import Results from '@/components/lab/Results';
import '@/components/lab/lab.css';

export const metadata: Metadata = { title: 'Opening study', robots: { index: false, follow: false }, alternates: { canonical: '/lab' } };

export default function Page() {
  return (
    <div className="wrap lab-start">
      <h1>Two openings, one question</h1>
      <p>Does someone who has never seen this site touch it within ten seconds, without being told to? Open one, hand over the device and say nothing. Show each person only one first, and swap which one that is.</p>
      <div className="row"><a className="btn" href="/lab/document?watch">Open A, the document</a><a className="btn" href="/lab/drawing?watch">Open F, the drawing</a></div>
      <h2>Two stills to compare first</h2>
      <p>Pictures only. Nothing in them responds yet.</p>
      <ul><li>The chart: <a href="/lab/still/chart">as someone finds it</a>, <a href="/lab/still/chart-found">after the discovery</a></li><li>The workbench: <a href="/lab/still/workbench">as someone finds it</a>, <a href="/lab/still/workbench-found">after the discovery</a></li></ul>
      <h2>On this device</h2>
      <Results />
      <p className="small muted">Results stay in this browser. Nothing is sent.</p>
    </div>
  );
}
