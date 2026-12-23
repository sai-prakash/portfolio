import { MDXRemote } from 'next-mdx-remote/rsc';
import remarkGfm from 'remark-gfm';
import rehypeSlug from 'rehype-slug';
import type { ReactNode } from 'react';
import DemoRenderer from './demos/DemoRenderer';
import { getPost } from '@/lib/content';

const showDrafts = process.env.SHOW_DRAFTS === '1' || process.env.NODE_ENV === 'development';

// MDX content passes these as strings (before="218"): next-mdx-remote strips JS expressions
// such as before={218} by default, which left the chart blank and printed "NaN% less".
function BeforeAfter({ label, before: b, after: a, unit = 'min' }: { label?: string; before: number | string; after: number | string; unit?: string }) {
  const before = Number(b);
  const after = Number(a);
  if (!Number.isFinite(before) || !Number.isFinite(after) || before <= 0) return null;
  const pct = Math.round((1 - after / before) * 100);
  return (
    <div className="before-after" role="img" aria-label={`${label ?? 'Measured'}: ${before} ${unit} before, ${after} ${unit} after, ${pct}% less.`}>
      <p aria-hidden="true" style={{ margin: 0, fontWeight: 600, color: 'var(--ink)' }}>{label}</p>
      <div className="bars" aria-hidden="true">
        <div className="bar"><span>Before</span><i style={{ width: '100%' }} /><span>{before} {unit}</span></div>
        <div className="bar after"><span>After</span><i style={{ width: `${(after / before) * 100}%` }} /><span>{after} {unit}</span></div>
      </div>
      <p className="result" aria-hidden="true">{pct}% less</p>
    </div>
  );
}

// A link to an article that isn't published yet would 404 in production. Show the title as
// plain text instead; it becomes a link again automatically once the post is published.
function A({ href = '', children, ...rest }: { href?: string; children?: ReactNode }) {
  const m = href.match(/^\/writing\/([^/?#]+)\/?(?:[?#].*)?$/);
  if (m && m[1] !== 'tag' && !getPost(m[1])) {
    return <span className="soon">{children} <small>(article coming soon)</small></span>;
  }
  return <a href={href} {...rest}>{children}</a>;
}

const components = {
  a: A,
  Demo: ({ name, caption }: { name: string; caption?: string }) => <DemoRenderer name={name} caption={caption} />,
  Embed: ({ src, title, height = 480 }: { src: string; title: string; height?: number }) => (
    <figure>
      <iframe className="embed" src={src} title={title} height={height} loading="lazy"
        sandbox="allow-scripts allow-same-origin allow-forms allow-popups" referrerPolicy="no-referrer" />
      <figcaption><a href={src}>Open “{title}” in a new tab</a></figcaption>
    </figure>
  ),
  BeforeAfter,
  ReviewFlow: () => (
    <ol className="flow-steps" aria-label="Document review lifecycle">
      <li><strong>1. Read</strong><span>Keep the source page and the location of its text together.</span></li>
      <li><strong>2. Extract</strong><span>Pair the proposed field value with the relevant passage.</span></li>
      <li><strong>3. Review</strong><span>Show the original value and source side by side. Capture the reviewer’s decision.</span></li>
      <li><strong>4. Verify</strong><span>Use verified answers as reference data. Keep unresolved fields out of that set.</span></li>
    </ol>
  ),
  Figure: ({ src, alt, caption }: { src: string; alt: string; caption?: string }) => (
    <figure>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={alt} loading="lazy" />
      {caption ? <figcaption>{caption}</figcaption> : null}
    </figure>
  ),
  Callout: ({ tone = 'note', children }: { tone?: string; children: ReactNode }) => <div className={`callout ${tone}`}>{children}</div>,
  EditorNote: ({ children }: { children: ReactNode }) => (showDrafts ? <aside className="editor-note">{children}</aside> : null),
};

export default function Mdx({ source }: { source: string }) {
  return (
    <div className="prose">
      <MDXRemote source={source} components={components} options={{ mdxOptions: { remarkPlugins: [remarkGfm], rehypePlugins: [rehypeSlug] } }} />
    </div>
  );
}
