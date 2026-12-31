import type { Metadata, Viewport } from 'next';
import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';
import '@fontsource-variable/hanken-grotesk';
import '@fontsource-variable/jetbrains-mono';
import hanken from '@fontsource-variable/hanken-grotesk/files/hanken-grotesk-latin-wght-normal.woff2';
import './globals.css';
import './interactions.css';
import './home.css';
import '@/components/calm.css';
import "./portfolio.css";
import "./edition.css";
import Ground from '@/components/ground/Ground';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import AskSai from '@/components/AskSai';
import Toast from '@/components/Toast';
import AgentView from '@/components/AgentView';
import Dot from '@/components/dot/Dot';
import Turn from '@/components/Turn';
import Visits from '@/components/visits/Visits';
import JsonLd from '@/components/JsonLd';
import { site } from '@/lib/site';
import { themeScript } from '@/components/ThemeToggle';

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.title, template: '%s — Sai Prakash' },
  description: site.description,
  alternates: { canonical: '/', types: { 'application/rss+xml': '/feed.xml', 'text/plain': '/llms.txt' } },
  openGraph: { type: 'website', siteName: site.name, title: site.title, description: site.description, url: '/' },
  twitter: { card: 'summary_large_image' },
  robots: { index: true, follow: true },
  authors: [{ name: site.name, url: site.url }],
};

export const viewport: Viewport = { themeColor: [{ media: '(prefers-color-scheme: light)', color: '#FAF6EE' }, { media: '(prefers-color-scheme: dark)', color: '#191916' }] };

const person = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: site.name,
  url: site.url,
  jobTitle: 'Staff Design Engineer',
  worksFor: { '@type': 'Organization', name: 'JPMorgan Chase' },
  address: { '@type': 'PostalAddress', addressLocality: 'Bengaluru', addressCountry: 'IN' },
  email: `mailto:${site.email}`,
  sameAs: [site.linkedin, site.github],
  alumniOf: [{ '@type': 'CollegeOrUniversity', name: 'BITS Pilani' }, { '@type': 'CollegeOrUniversity', name: 'Birla Institute of Technology, Mesra' }],
  knowsAbout: ['Design systems', 'AI agents', 'Model Context Protocol', 'LLM evaluation', 'Accessibility', 'WebGPU', 'React', 'Next.js', 'Applied AI'],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <link rel="preload" as="font" type="font/woff2" href={hanken} crossOrigin="anonymous" />
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <Ground />
        <Header />
        <main id="main">{children}</main>
        <Footer />
        <Dot />
        <Turn />
        <Visits />
        <AskSai />
        <Toast />
        <AgentView />
        <JsonLd data={person} />
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
