import Link from 'next/link';
export default function NotFound() {
  return (
    <div className="wrap page-head page-end">
      <h1>That page isn&apos;t here.</h1>
      <p>It may have moved. Try <Link href="/work">selected work</Link> or the <Link href="/playground">playground</Link>.</p>
    </div>
  );
}
