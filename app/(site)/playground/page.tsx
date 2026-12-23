import type { Metadata } from 'next';
import Link from 'next/link';
import HeadlineStrings from '@/components/HeadlineStrings';
import Kolam from '@/components/Kolam';
import ControlStudy from '@/components/ControlStudy';
import Playground from '@/components/Playground';
import PaymentLab from '@/components/demos/PaymentLab';

export const metadata: Metadata = {
  title: 'Playground · Evaluating generated interfaces',
  description: 'Try a broken payment form, then compare system checks with task requirements for generated UI.',
  alternates: { canonical: '/playground' },
};

export default function PlaygroundPage() {
  return <div className="wrap section">
    <div className="lab-grid">
      <div>
        <p className="eyeline">Playground / 01</p>
        <h1 className="h-big">A perfect score on a broken form</h1>
        <p className="lede" style={{marginTop:'1rem'}}>This sample passes all six system rules without an approval button. Restore both controls. Try approving with an empty reference, then enter a fictional one and press Tab and Enter.</p>
        <a href="#method">See the results across three examples</a>
      </div>
      <PaymentLab />
    </div>
    <ControlStudy />
    <section id="generate" className="stories">
      <p className="eyeline">Playground / 03</p>
      <h2>Grade an interface</h2>
      <p className="lede">Use the prepared examples or run a model locally with WebGPU. Six rules check the design system. Each preset has separate task requirements. Custom prompts receive only the system checks.</p>
      <Playground />
    </section>
    <section id="kolam" className="khero khero-grid play-corner" aria-label="Kolam and sound experiment">
      <div><p className="eyeline">Playground / 04 · Kolam and sound</p>
      <HeadlineStrings />
      <p className="lede">A kolam is a drawing made by looping lines around dots. Here each dot changes a constraint. Try making one continuous loop, then listen to the pattern.</p>
      <Link href="/system">Explore this site’s design system</Link></div>
      <Kolam />
    </section>
  </div>;
}
