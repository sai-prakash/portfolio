import { pageMetadata } from '@/lib/page-metadata';
import Link from 'next/link';
import { getPosts, getTags } from '@/lib/content';
import { PostList } from '@/components/Cards';

export const metadata = pageMetadata(
  '/writing',
  'Writing: design systems for AI agents, LLM products and evaluation',
  'Writing by Sai Prakash on reviewing AI answers, measuring task completion and designing component guidance for coding agents.',
);

export default function WritingIndex() {
  const posts = getPosts();
  // A topic page with one article is a dead end, so only show topics that lead somewhere.
  const tags = getTags().filter((t) => t.count > 1 && t.count < posts.length);
  return (
    <div className="wrap page-head page-end">
      <h1>Writing</h1>
      <p>Short notes on building AI products and design systems.</p>
      {tags.length > 0 && (
        <nav aria-label="Topics"><ul className="tags">{tags.map((t) => <li key={t.slug}><Link href={`/writing/tag/${t.slug}`}>{t.tag}</Link></li>)}</ul></nav>
      )}
      <h2 className="visually-hidden">All articles</h2>
      <div style={{ marginTop: '2.5rem' }}>{posts.length ? <PostList posts={posts} /> : <p className="muted">New articles are on the way.</p>}</div>
    </div>
  );
}
