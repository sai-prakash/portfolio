import { MDXRemote } from 'next-mdx-remote/rsc';
import remarkGfm from 'remark-gfm';
import rehypeSlug from 'rehype-slug';
import type { ReactNode } from 'react';
import DemoRenderer from './demos/DemoRenderer';
import './case/case.css';
import Decision from './case/Decision';
import Pipeline from './case/Pipeline';
import Diagram from './case/Diagram';
import SharedList from './case/SharedList';
import Portal from './case/Portal';
import Apps from './case/Apps';
import Sketch from './sketch/Sketch';
import Screen from './screens/Screen';
import CodeFrom from './work/CodeFrom';
import { workFor } from './work/source';
import { getPost } from '@/lib/content';

const showDrafts = process.env.NODE_ENV === 'development' && !process.env.VERCEL_ENV;

// MDX content passes these as strings (before="218"): next-mdx-remote strips JS expressions
// such as before={218} by default, which left the chart blank and printed "NaN% less".
function BeforeAfter({ label, before: b, after: a, unit = 'min' }: { label?: string; before: number | string; after: number | string; unit?: string }) {
  const before = Number(b);
  const after = Number(a);
  if (!Number.isFinite(before) || !Number.isFinite(after) || before <= 0) return null;
  const words = unit === 'min' ? 'minutes' : unit;
  return (
    <figure className="before-after">
      <p className="ba-words">From {before} {words} to {after}</p>
      <div className="bars" aria-hidden="true"><i /><i style={{ width: `${(after / before) * 100}%` }} /></div>
      {label && <figcaption className="ba-label">{label}</figcaption>}
    </figure>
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
  Demo: ({ name, caption }: { name: string; caption?: string }) => <DemoRenderer name={name} caption={caption} work={workFor(name)} />,
  Embed: ({ src, title, height = 480 }: { src: string; title: string; height?: number }) => (
    <figure>
      <iframe className="embed" src={src} title={title} height={height} loading="lazy"
        sandbox="allow-scripts allow-same-origin allow-forms allow-popups" referrerPolicy="no-referrer" />
      <figcaption><a href={src}>Open “{title}” in a new tab</a></figcaption>
    </figure>
  ),
  BeforeAfter,
  Result: ({ children, label }: { children: ReactNode; label: string }) => <figure className="before-after"><p className="ba-words">{children}</p><figcaption className="ba-label">{label}</figcaption></figure>,
  Decision,
  Diagram,
  Pipeline,
  Apps,
  Portal,
  SharedList,
  Screen,
  CodeFrom,
  Sketch: ({ name, caption }: { name: string; caption?: string }) => (
    <figure className="case-sketch"><Sketch name={name} />{caption && <figcaption>{caption}</figcaption>}</figure>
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
