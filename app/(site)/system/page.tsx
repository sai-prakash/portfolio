import { pageMetadata } from '@/lib/page-metadata';
import Link from 'next/link';
import { colors, fixed, radius, rules, space, type } from '@/lib/tokens';
import { contrast } from '@/lib/contrast';
import { SYSTEM_PROMPT } from '@/lib/playground';
import CopyButton from '@/components/CopyButton';

export const metadata = pageMetadata(
  '/system',
  'The system this site is made of',
  'The design tokens, type scale and component rules behind this site, the same spec agents get as a compact prompt and as JSON.',
);

export default function SystemPage() {
  const paper = colors.find((c) => c.name === 'paper')!;
  return (
    <div className="wrap section">
      <h1 style={{ fontSize: 'var(--fs-hero)', letterSpacing: '-0.03em', maxWidth: '16ch' }}>The system this site is made of.</h1>
      <p className="lede" style={{ marginTop: '1rem' }}>Every text size, corner and colour in the stylesheets comes from this system, and a test fails if one doesn’t. People read it on this page; agents get the same thing as a <Link href="/design-system.json">JSON file</Link> or a compact prompt.</p>
      <div className="row" style={{ marginTop: '1.2rem' }}><CopyButton text={SYSTEM_PROMPT} label="Copy the agent prompt" /><Link className="btn ghost small" href="/design-system.json">Open design-system.json</Link></div>

      <h2 style={{ marginTop: '3.5rem' }}>Three marks</h2>
      <p className="lede" style={{ marginTop: '0.6rem' }}>I build tools that help people check things, so this site marks up its own claims the way a careful reader would. Each mark has one meaning everywhere.</p>
      <ul className="marks-key">
        <li><b><del>90</del> 20 min</b><strong>Strike</strong><p>What was replaced: an old number, a rejected option, a wrong answer. Never “off” or “disabled”.</p></li>
        <li><b><mark>30 days of receipt</mark></b><strong>Highlight</strong><p>The evidence. If you can press it, it shows you where it came from.</p></li>
        <li><b><span className="trace" aria-hidden="true" />Page 4</b><strong>Trace</strong><p>A line from a claim to its source. It always ends at something you can read.</p></li>
      </ul>

      <h2 style={{ marginTop: '3.5rem' }}>Colour</h2>
      <p className="muted">Contrast is measured against the page background, in both themes.</p>
      <div className="grid-3" style={{ marginTop: '1.2rem' }}>
        {colors.map((c) => {
          const [l, d] = [contrast(c.light, paper.light), contrast(c.dark, paper.dark)];
          return (
            <div className="card" key={c.name} style={{ gap: '0.4rem' }}>
              <div style={{ display: 'flex', gap: 6 }} aria-hidden="true">
                <span style={{ flex: 1, height: 48, borderRadius: 'var(--r-inset)', background: c.light, border: '1px solid var(--line)' }} />
                <span style={{ flex: 1, height: 48, borderRadius: 'var(--r-inset)', background: c.dark, border: '1px solid var(--line)' }} />
              </div>
              <h3 style={{ fontSize: 'var(--fs-m)', fontFamily: 'var(--f-mono)' }}>{c.name}</h3>
              <p className="small muted" style={{ margin: 0 }}>{c.use}</p>
              <p className="small" style={{ margin: 0 }}>Light {c.light}, {l.toFixed(1)}:1. Dark {c.dark}, {d.toFixed(1)}:1</p>
            </div>
          );
        })}
      </div>

      <h3 style={{ marginTop: '2.5rem' }}>Colours that stay put</h3>
      <p className="muted">Some panels stay dark in both themes, and a document inside a demo stays paper.</p>
      <ul className="swatches">
        {fixed.map((c) => <li key={c.name}><span style={{ background: `var(--${c.name})` }} aria-hidden="true" /><code>{c.name}</code><span className="small muted">{c.use}</span></li>)}
      </ul>

      <h2 style={{ marginTop: '3.5rem' }}>Type</h2>
      <div style={{ overflowX: 'auto' }} tabIndex={0} role="region" aria-label="Type scale">
      <table className="prose" style={{ maxWidth: 'none', display: 'table', marginTop: '1rem' }}>
        <thead><tr><th scope="col">Token</th><th scope="col">Size</th><th scope="col">Face</th><th scope="col">Use</th></tr></thead>
        <tbody>{type.map((t) => <tr key={t.name}><td><code>{t.name}</code></td><td><code>{t.value}</code></td><td>{t.font}</td><td>{t.use}</td></tr>)}</tbody>
      </table>
      </div>

      <h2 style={{ marginTop: '3.5rem' }}>Space and shape</h2>
      <div className="row" style={{ alignItems: 'flex-end', marginTop: '1rem' }} aria-label="Spacing scale in pixels">
        {space.map((s) => <div key={s} style={{ textAlign: 'center' }}><div style={{ width: s, height: s, background: 'var(--indigo)', borderRadius: 'var(--r-small)' }} aria-hidden="true" /><span className="small">{s}</span></div>)}
      </div>
      <ul className="swatches corners">
        {radius.map((r) => <li key={r.name}><span style={{ borderRadius: r.value }} aria-hidden="true" /><code>{r.name} {r.value}</code><span className="small muted">{r.use}</span></li>)}
      </ul>

      <h2 style={{ marginTop: '3.5rem' }}>Components, one rule each</h2>
      <ul className="post-list" style={{ marginTop: '1rem' }}>
        {rules.map((r) => <li key={r.component}><span className="small" style={{ fontWeight: 600 }}>{r.component}</span><div><p style={{ margin: 0, color: 'var(--ink)' }}>{r.rule}</p></div></li>)}
      </ul>
      <p style={{ marginTop: '2rem' }}>See an agent build with these rules in the <Link href="/playground">playground</Link>.</p>
    </div>
  );
}
