import { pageMetadata } from '@/lib/page-metadata';
import { Suspense } from 'react';
import Link from 'next/link';
import Kolam from '@/components/Kolam';
import ControlStudy from '@/components/ControlStudy';
import '@/components/case/case.css';
import Playground from '@/components/Playground';
import Lesson from '@/components/ask/Lesson';
import Tv from '@/components/tv/Tv';
import PaymentLab, { LinkedPaymentLab } from '@/components/demos/PaymentLab';

export const metadata = pageMetadata(
  '/playground',
  'Playground · Passion TV and other experiments',
  'Play with a 3D sun, a monster who loves ice cream, a payment form that fools its own test, and a small AI model in your browser.',
);

export default function PlaygroundPage() {
  return <div className="wrap page-head page-end">
    <h1>Things I made because I couldn’t stop</h1>
    <p>Pick a channel. Everything on Passion TV works, and the remote is yours.</p>
    <Tv />
    <Lesson />
    <div className="lab-grid block" id="form">
      <div>
        <h2>A perfect score on a broken form</h2>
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
