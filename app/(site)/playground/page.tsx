import { pageMetadata } from '@/lib/page-metadata';
import { Suspense } from 'react';
import Link from 'next/link';
import Kolam from '@/components/Kolam';
import ControlStudy from '@/components/ControlStudy';
import '@/components/case/case.css';
import Playground from '@/components/Playground';
import PaymentLab, { LinkedPaymentLab } from '@/components/demos/PaymentLab';

export const metadata = pageMetadata(
  '/playground',
  'Playground · Evaluating generated interfaces',
  'Try a broken payment form, then compare system checks with task requirements for generated UI.',
);

export default function PlaygroundPage() {
  return <div className="wrap page-head page-end">
    <div className="lab-grid">
      <div>
        <h1>A perfect score on a broken form</h1>
        <p className="lede" style={{marginTop:'1rem'}}>This form follows every rule of its design system, and nobody can pay with it. Turn on the two missing parts, then try to approve a payment.</p>
        <a href="#method">See the results across three examples</a>
      </div>
      <Suspense fallback={<PaymentLab />}><LinkedPaymentLab /></Suspense>
    </div>
    <ControlStudy />
    <section id="generate" className="stories">
      <h2>Grade an interface</h2>
      <p className="lede">Pick an example and see how it scores, or run a small model in your browser. Six rules check the design system. Each preset has separate task requirements. Custom prompts receive only the system checks.</p>
      <Playground />
    </section>
    <section id="kolam" className="khero khero-grid play-corner" aria-label="Draw a kolam">
      <div>
      <h2>Every dot is a rule. Can you draw one line around them all?</h2>
      <p className="lede">A kolam is a South Indian floor drawing, made by looping a line around dots. Add or remove a dot and the line finds a new way round. Try to make it one unbroken loop.</p>
      <Link href="/system">Explore this site’s design system</Link></div>
      <Kolam />
    </section>
  </div>;
}
