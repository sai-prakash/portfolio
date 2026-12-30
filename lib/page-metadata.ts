import type { Metadata } from 'next';
import { site } from './site';

export const shareCards: Record<string, string> = {
  ask: 'Ask my work anything',
  break: 'Go on, break this page',
  catch: 'One of these AI answers is wrong',
  check: 'Paste your code. Get a design check.',
  hire: 'Design systems and applied AI',
  cv: 'Staff Design Engineer · One-page CV',
  work: 'Selected design engineering work',
  writing: 'Notes on AI, interface design and evaluation',
  about: 'From front-end development to design engineering',
  accessibility: 'Keyboard, motion and reading preferences',
  privacy: 'What this site counts, and what it asks first',
  playground: 'Can a broken interface pass every check?',
  system: 'The design system behind this site',
};

export function pageMetadata(path: string, title: string, description: string): Metadata {
  const shareTitle = title.includes(site.name) ? title : title + ' — ' + site.name;
  const section = path.split('/')[1];
  const images = [{ url: '/share/' + section, width: 1200, height: 630, alt: shareCards[section] }];
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { type: 'website', siteName: site.name, title: shareTitle, description, url: path, images },
    twitter: { card: 'summary_large_image', images, title: shareTitle, description },
  };
}
