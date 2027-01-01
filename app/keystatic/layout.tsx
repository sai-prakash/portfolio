import { notFound } from 'next/navigation';
import KeystaticApp from './keystatic';
export const metadata = { title: 'Edit content', robots: { index: false, follow: false } };
export default function Layout() {
  // The editor only runs on Sai's own computer. Deployed sites, live and preview, show a missing page.
  if (process.env.VERCEL_ENV) notFound();
  return (
    <html lang="en">
      <body>
        <KeystaticApp />
      </body>
    </html>
  );
}
