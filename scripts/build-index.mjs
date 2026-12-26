// Builds public/search-index.json: the passages the in-browser guide retrieves from.
// Runs before every build (npm "prebuild"). Respects draft status like the site does.
import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import GithubSlugger from 'github-slugger';
import { BREAK } from '../lib/ask/find.ts';

const root = process.cwd();
const showDrafts = process.env.NODE_ENV === 'development' && !process.env.VERCEL_ENV;
const out = [];

function clean(md) {
  return md
    .replace(/<EditorNote>[\s\S]*?<\/EditorNote>/g, '')
    .replace(/<[A-Z][^>]*\/>/g, '')
    .replace(/<\/?[A-Z][^>]*>/g, '')
    .replace(/```[\s\S]*?```/g, '')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    // Every paragraph and list item ends as a sentence, so none runs into the next.
    .split(/\n\s*\n|\n(?=\s*(?:[-*]|\d+\.) )/)
    .map((p) => p.replace(/^\s*(?:[-*]|\d+\.) /, '').replace(/[*_`>#|]/g, ' ').replace(/\s+/g, ' ').replace(/ ([.,;:?!])/g, '$1').trim())
    .filter(Boolean)
    .map((p) => p.replace(/:$/, '.').replace(/([^.?!”)])$/, '$1.'))
    .join(' ');
}

/** Long sections become passages of about 180 words. A sentence is never cut in two. */
function passages(text) {
  const all = []; let now = '';
  for (const s of text.split(BREAK)) { if (now && `${now} ${s}`.split(' ').length > 190) { all.push(now); now = s; } else now = now ? `${now} ${s}` : s; }
  return now ? [...all, now] : all;
}

function chunk(kind, dir, urlBase) {
  const full = path.join(root, 'content', dir);
  if (!fs.existsSync(full)) return;
  for (const f of fs.readdirSync(full).filter((x) => x.endsWith('.mdx'))) {
    const { data, content } = matter(fs.readFileSync(path.join(full, f), 'utf8'));
    if (!showDrafts && data.status !== 'published') continue;
    const slug = f.replace(/\.mdx$/, '');
    const url = `${urlBase}/${slug}`;
    const title = String(data.title);
    const intro = [data.headline, data.description].filter(Boolean).map((t) => t.replace(/([^.?!”)])$/, '$1.')).join(' ');
    if (intro) out.push({ id: `${slug}#intro`, kind, title, heading: title, url, text: intro });
    const anchors = new GithubSlugger();
    const sections = content.split(/\n(?=## )/);
    for (const s of sections) {
      const m = s.match(/^## (.+)/);
      const heading = m ? m[1].trim() : title;
      const sectionUrl = m ? url + '#' + anchors.slug(heading) : url;
      const text = clean(m ? s.slice(m[0].length) : s);
      if (text.split(' ').length < 12) continue;
      for (const part of passages(text)) out.push({ id: `${slug}#${out.length}`, kind, title, heading, url: sectionUrl, text: part });
    }
  }
}

chunk('case study', 'work', '/work');
chunk('article', 'posts', '/writing');

// Facts a recruiter asks about, from content/about.json
const about = JSON.parse(fs.readFileSync(path.join(root, 'content', 'about.json'), 'utf8'));
for (const [i, fact] of about.facts.entries()) {
  out.push({ id: `about#${i}`, kind: 'about', title: 'About Sai', heading: fact.topic, url: '/about', text: fact.text });
}

// Where he comes from, one passage for each stop on the road
const journey = JSON.parse(fs.readFileSync(path.join(root, 'content', 'journey.json'), 'utf8'));
for (const stop of journey.stops) for (const file of stop.files) out.push({ id: `journey#${file.id}`, kind: 'journey', title: stop.place, heading: file.name, url: `/about#${file.id}`, text: `${file.line} ${file.text}` });

// The CV, one passage for each line, read from the page itself so there is only one copy
let place = '', job = '';
for (const line of fs.readFileSync(path.join(root, 'app/(site)/cv/page.tsx'), 'utf8').split('\n')) {
  const plain = (s) => s.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').trim();
  place = line.match(/<h2 id="(?:bank|sap)">(.*?)<\/h2>/)?.[1] ?? place;
  const role = line.match(/<h3>(.*?)<span>/); if (role) job = plain(role[1]);
  for (const [, item] of line.matchAll(/<li>(.*?)<\/li>/g)) out.push({ id: `cv#${out.length}`, kind: 'cv', title: place, heading: job, url: '/cv', text: plain(item) });
  const tools = line.match(/<strong>Tools<\/strong> · (.*?)<\/p>/);
  if (tools) out.push({ id: 'cv#tools', kind: 'cv', title: 'JPMorgan Chase', heading: 'Tools', url: '/cv', text: plain(tools[1]) });
}

fs.mkdirSync(path.join(root, 'public'), { recursive: true });
fs.writeFileSync(path.join(root, 'public', 'search-index.json'), JSON.stringify(out));
console.log(`search index: ${out.length} passages`);
