import Link from 'next/link';
import { formatDate, type Post } from '@/lib/content';

export function PostList({ posts, showDates = true }: { posts: Post[]; showDates?: boolean }) {
  return (
    <ul className="posts">
      {posts.map((p) => (
        <li key={p.slug} data-track={p.track}>
          <h3><Link href={`/writing/${p.slug}`}>{p.title}</Link></h3>
          <p>{p.description}</p>
          <p className="posts-meta">{showDates && <><time dateTime={p.publishedAt}>{formatDate(p.publishedAt)}</time> · </>}{p.readingMinutes} min read{p.status === 'draft' && ' · Draft'}</p>
        </li>
      ))}
    </ul>
  );
}
