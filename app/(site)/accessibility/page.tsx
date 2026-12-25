import { pageMetadata } from '@/lib/page-metadata';
import Link from 'next/link';
import SelfAudit from '@/components/SelfAudit';
import { site } from '@/lib/site';
import { getPost } from '@/lib/content';

export const metadata = pageMetadata(
  '/accessibility',
  'Accessibility: built for every reader',
  'How this site is built for keyboard, screen reader and low-vision users, with the WCAG criteria behind each choice and a live audit of the page in your browser.',
);

const items = [
  ['Works without a mouse', 'Try Tab to move between controls and Enter to activate the approval button in the playground.', '2.1.1 · 2.4.3'],
  ['Skip link and landmarks', 'The first Tab reaches "Skip to content". Header, navigation, main content and footer are marked up as such.', '2.4.1'],
  ['Visible focus', 'A clear focus ring on every control.', '2.4.7'],
  ['Contrast, measured', 'The target for normal text is 4.5:1 against its background. The audit on this page samples this page in the active theme.', '1.4.3'],
  ['Colour and text', 'Check results and statuses say Pass, Fail or a word like Draft, so nothing depends on seeing red or green.', '1.4.1'],
  ['Text that grows', 'Type is set in rem and the layout reflows to one column instead of scrolling sideways.', '1.4.4 · 1.4.10'],
  ['No dragging required', 'The payment form uses checkboxes that can be changed with Space.', '2.5.7'],
  ['Motion on your terms', 'Things move only to explain a change. If your device asks for less motion, the change is instant. Sound stays off until you ask a film to read to you.', '2.2.2 · 2.3.3'],
  ['Names, roles and labels', 'Every control has a name, every field a label, every toggle a state.', '4.1.2 · 3.3.2'],
];

export default function AccessibilityPage() {
  return (
    <div className="wrap page-head page-end">
      <h1>Built for every reader</h1>
      <p>Screen readers were reading interfaces long before AI agents did, and the structure that serves one serves the other. This site aims to meet WCAG 2.1 AA.</p>
      <div className="hero-grid" style={{ marginTop: '2.5rem' }}>
        <ul className="post-list">
          {items.map(([t, d, w]) => (
            <li key={t}><span className="small muted">WCAG {w}</span><div><h2 style={{ fontSize: 'var(--fs-h)' }}>{t}</h2><p>{d}</p></div></li>
          ))}
        </ul>
        <div className="aside-sticky">
          <SelfAudit />
          <p className="small muted">Without WebGPU, the question tool on the <Link href="/hire">contact page</Link> quotes passages from this site. The <Link href="/playground">playground</Link> uses prepared examples. Found a problem? Email <a href={`mailto:${site.email}`}>{site.email}</a>.</p>
          {getPost('accessibility-is-a-design-system-feature') && (
            <p className="small"><Link href="/writing/accessibility-is-a-design-system-feature">Why accessibility belongs in the design system</Link></p>
          )}
        </div>
      </div>
    </div>
  );
}
