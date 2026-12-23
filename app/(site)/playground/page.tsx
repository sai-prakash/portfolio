import type { Metadata } from 'next';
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
        <p className="lede" style={{marginTop:'1rem'}}>The original grader gave this form six out of six. It had no approval button. Toggle the two controls, then try approving with an empty reference.</p>
        <a href="#generate">Compare generated interfaces</a>
      </div>
      <PaymentLab />
    </div>
    <section id="generate" className="stories">
      <p className="eyeline">Playground / 02</p>
      <h2>Compare two attempts</h2>
      <p className="lede">Use the prepared examples or run a model locally with WebGPU. Six rules check the design system. Each preset has separate task requirements. Custom prompts receive only the system checks.</p>
      <Playground />
    </section>
  </div>;
}
