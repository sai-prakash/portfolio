import { pageMetadata } from '@/lib/page-metadata';
import { Suspense } from 'react';
import Kolam from '@/components/Kolam';
import ControlStudy from '@/components/ControlStudy';
import '@/components/case/case.css';
import Playground from '@/components/Playground';
import Lesson from '@/components/ask/Lesson';
import Fold from '@/components/Fold';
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
    <div className="folds">
      <Fold id="lesson" title="Why AI can sound sure and be wrong" note="Three small things to try"><Lesson /></Fold>
      <Fold id="form" title="A perfect score on a broken form" note="Every rule passes, and nobody can pay">
        <p className="lede">This form follows every rule of its design system. Turn on the two missing parts, then try to approve a payment.</p>
        <Suspense fallback={<PaymentLab />}><LinkedPaymentLab /></Suspense>
      </Fold>
      <Fold id="method" title="What does a passing score miss?" note="13 incomplete screens, two sets of checks"><ControlStudy /></Fold>
      <Fold id="generate" title="Grade an interface" note="Use an example, or run a small AI model in your browser">
        <p className="lede">Six rules check the design system. Each example also has its own task to pass. Your own prompts get only the system checks.</p>
        <Playground />
      </Fold>
      <Fold id="kolam" title="Draw one line around every dot" note="A kolam, a South Indian floor drawing">
        <p className="lede">Add or remove a dot and the line finds a new way round. Try to make it one unbroken loop.</p>
        <Kolam />
      </Fold>
    </div>
  </div>;
}
