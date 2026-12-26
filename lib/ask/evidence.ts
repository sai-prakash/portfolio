// Common questions have evidence picked by hand, because matching words often picks the wrong sentence.
// tests/ask.test.mjs checks that every quote is still on the site.
import { makeFinder, sentences, type Found, type Passage } from './find.ts';

type Pick = [title: string, starts: string];
export type Bars = { from: number; to: number; unit: string; label?: string };
const BARS: Record<string, Bars> = {
  'golden-datasets': { from: 90, to: 20, unit: 'minutes per document, checked by a person' },
  linter: { from: 137, to: 39, unit: 'design system errors on average, in the apps checked' },
  handoff: { from: 40, to: 5, label: 'under 5', unit: '% of designs rejected by engineering' },
};

type Topic = { key: string; test: RegExp; picks: Pick[]; bars?: keyof typeof BARS };
export const TOPICS: Topic[] = [
  { key: 'gap', picks: [], test: /\b(swift|swiftui|kotlin|kubernetes|k8s|terraform|aws|gcp|java(?!script)|golang|rust|c\+\+|angular|vue|unity|unreal|native (ios|android)|(fluent|fluency|c1|c2|b2|native|conversational)[\w ,]*german|german (speaker|fluency)|p&l|graphql|pytorch|tensorflow|cuda|(pre-?)?train\w* (\w+ )?(foundation|large|language) models|fine[- ]?tun\w*|budget|line manag\w*|people manager|phd)\b/i },
  { key: 'german', test: /\b(speak|learn\w*|language|know)\b.*\bgerman\b|\bgerman\b.*\b(language|skills|level)\b/i, picks: [['About Sai', 'My German is at beginner level']] },
  { key: 'start', test: /\b(notice period|start date|when can (you|he) (start|join)|available from|availability)\b/i, picks: [['About Sai', 'I can start about three months']] },
  { key: 'move', test: /\b(germany|german|berlin|munich|frankfurt|london|uk|united kingdom|dubai|abu dhabi|uae|emirates|europe|eu|amsterdam|dublin|paris|relocat\w*|visa|sponsorship|based in|where (is|are|does) .*(live|based))\b/i, picks: [['About Sai', 'I am based in Bengaluru'], ['About Sai', 'I can start about three months']] },
  { key: 'child', test: /\b(child(hood)?|grew up|grow up|chapra|as a kid|first computer|how did (you|he) start|passion|logo)\b/i, picks: [['Chapra', 'I typed a few commands'], ['Chapra', 'So I made “Hello, I am Sai”'], ['Chapra', 'I drew cards by hand']] },
  { key: 'wrong', test: /\b(wrong|fail\w*|mistakes?|broke|stuck|stalled|difficult|hardest)\b/i, picks: [['Golden datasets for AI', 'They filled the memory'], ['Liquidity Co-Pilot', 'Each one solved the problem for half'], ['Tyre ordering portal', 'I don’t know if it was built']] },
  { key: 'mcp', test: /\b(mcp|model context protocol|agentic|coding agents?)\b/i, picks: [['JPMorgan Chase', 'Wrote the MCP specifications'], ['Design systems for agents', 'An MCP server lets the agent']] },
  { key: 'eval', bars: 'linter', test: /\b(evals?|evaluat\w*|measure\w*|benchmark\w*|model (output|quality)|hallucinat\w*|guardrails?)\b/i, picks: [['JPMorgan Chase', 'Built an evaluator that scores'], ['Golden datasets for AI', 'The second gives the team a reference answer'], ['Design system compliance', 'A checker can be wrong too']] },
  { key: 'a11y', test: /\b(accessib\w*|a11y|wcag|screen readers?|keyboard|inclusive)\b/i, picks: [['This site', 'So this site publishes'], ['JPMorgan Chase', 'React, TypeScript, Next.js']] },
  { key: 'people', test: /\b(adopt\w*|real users|people (actually )?(use|used)|used by|every day|in production|shipped|ship (it|products?|features?)|launch\w*|at scale)\b/i, picks: [['Design system compliance', 'Over 1,000 designers'], ['Golden datasets for AI', '15+ GenAI projects use the tool'], ['Story library', 'There was a leaderboard, and I persuaded']] },
  { key: 'saved', bars: 'golden-datasets', test: /\b(sav\w+|faster|impact|results?|outcomes?|metrics?|numbers|efficien\w*|roi)\b/i, picks: [['JPMorgan Chase', 'Average time from intake'], ['JPMorgan Chase', 'The team cut processing time'], ['Golden datasets for AI', 'It does not measure a reduction']] },
  { key: 'system', bars: 'handoff', test: /\b(design systems?|lint\w*|complian\w*|component librar\w*|design tokens?|figma|storybook)\b/i, picks: [['JPMorgan Chase', 'Built a design system compliance check'], ['SAP Labs India', 'Built a code-based living style guide'], ['JPMorgan Chase', 'Built a pipeline that converts Figma']] },
  { key: 'mentor', test: /\b(mentor\w*|coach\w*|grow (other|junior)|teach\w*)\b/i, picks: [['JPMorgan Chase', 'Mentored two engineers']] },
  { key: 'research', test: /\b(research\w*|interviews?|usability|user needs|discovery|observ\w*)\b/i, picks: [['Golden datasets for AI', 'I spent a week watching'], ['Tyre ordering portal', 'I visited a few dealers']] },
  { key: 'lead', test: /\b(stakeholders?|influenc\w*|leadership|lead(s|ing)?|led|strateg\w*|cross[- ]functional|work closely|collaborat\w*|communicat\w*)\b/i, picks: [['JPMorgan Chase', 'Set the strategy'], ['Story library', 'I partnered with'], ['SAP Labs India', 'Worked as the link']] },
  { key: 'back', test: /\b(back[- ]?end|python|fastapi|postgres\w*|databases?|apis?|full[- ]?stack|node)\b/i, picks: [['JPMorgan Chase', 'After large scans stalled'], ['JPMorgan Chase', 'React, TypeScript, Next.js']] },
  { key: 'code', test: /\b(cod(e|es|ed|ing|er)|front[- ]?end|react|typescript|javascript|next\.?js|html|css|program\w*|software|engineer(ing)?|build(s|ing)?|built)\b/i, picks: [['JPMorgan Chase', 'Designed a golden dataset tool'], ['Golden datasets for AI', 'I built a PDF viewer'], ['JPMorgan Chase', 'React, TypeScript, Next.js']] },
  { key: 'ai', bars: 'golden-datasets', test: /\b(ai|llms?|genai|generative|rag|prompts?|machine learning|ml|models?)\b/i, picks: [['About Sai', 'The tool extracts answers'], ['Golden datasets for AI', 'It finds other paragraphs'], ['Liquidity Co-Pilot', 'The answer comes first']] },
  { key: 'arvr', test: /\b(ar|vr|xr|webxr|3d|augmented|virtual reality)\b/i, picks: [['SAP Labs India', 'Built working AR and VR']] },
  { key: 'charts', test: /\b(data ?vi[sz]\w*|visuali[sz]ation|charts?|d3|dashboards?|real[- ]time|performance)\b/i, picks: [['SAP Labs India', 'Built real-time dashboards'], ['Tyre ordering portal', 'No request finished in under']] },
  { key: 'mobile', test: /\b(mobile|ios|android|offline|tablet)\b/i, picks: [['SAP Labs India', 'Led design through beta'], ['Field sales app', 'The app kept working']] },
  { key: 'prototype', test: /\b(prototyp\w*|workshops?|0[- ]?(to|-)[- ]?1|zero to one|ambigu\w*)\b/i, picks: [['SAP Labs India', 'Ran workshops'], ['Fuel delivery', 'I worked out the idea']] },
  { key: 'years', test: /\b(\d+\+? ?years?|seniority|staff|principal|background|career|sap|experience)\b/i, picks: [['About Sai', 'I have fourteen years'], ['About Sai', 'I was at SAP Labs']] },
  { key: 'study', test: /\b(degree|education|university|bachelor\w*|master\w*|study|studied)\b/i, picks: [['About Sai', 'I hold a']] },
  { key: 'award', test: /\b(awards?|recogni\w*|prizes?)\b/i, picks: [['About Sai', 'I was a finalist']] },
  { key: 'contact', test: /\b(contact|email|reach|hire|call|talk|linkedin)\b/i, picks: [['About Sai', 'The fastest way']] },
];

export type Evidence = { i: number; before: string; quote: string };
export type Answer = { how: 'picked' | 'words' | 'none'; evidence: Evidence[]; bars?: Bars; key?: string; found: Found };

const broad = new Set(['years', 'code']);

export function makeAnswerer(passages: Passage[]) {
  const { find, best } = makeFinder(passages);
  const quote = (i: number, line: string): Evidence => {
    const all = sentences(passages[i].text), k = all.indexOf(line);
    return { i, quote: line, before: k > 0 ? all[k - 1] : '' };
  };
  const pick = ([title, starts]: Pick): Evidence | null => {
    for (const [i, p] of passages.entries()) {
      if (p.title !== title) continue;
      const line = sentences(p.text).find((s) => s.startsWith(starts));
      if (line) return quote(i, line);
    }
    return null;
  };
  function answer(question: string): Answer {
    const found = find(question), all = TOPICS.filter((t) => t.test.test(question));
    if (all.some((t) => t.key === 'gap')) return { how: 'none', evidence: [], found };
    const named = /\b(cod\w+|react|typescript|front[- ]?end)\b/i.test(question);
    const topics = all.filter((t) => !broad.has(t.key) || (t.key === 'code' && named) || all.every((x) => broad.has(x.key)))
      .sort((a, b) => question.search(a.test) - question.search(b.test)).slice(0, 2);
    if (topics.length) {
      const evidence: Evidence[] = [];
      for (let n = 0; n < 3; n++) for (const t of topics) {
        const e = t.picks[n] && pick(t.picks[n]);
        if (e && evidence.length < 3 && !evidence.some((x) => x.quote === e.quote)) evidence.push(e);
      }
      if (evidence.length) return { how: 'picked', evidence, key: topics[0].key, bars: topics[0].bars ? BARS[topics[0].bars] : undefined, found };
    }
    const hits = found.order.filter((r) => r.cover >= 0.6 && r.hits >= Math.min(2, found.words.length) && r.score > 4.5).slice(0, 2);
    return hits.length ? { how: 'words', evidence: hits.map((r) => quote(r.i, best(r.i, found))), found } : { how: 'none', evidence: [], found };
  }
  return { answer, pick };
}

/** What this site says about one line of a job. It never says that a requirement is met: a person reads the sentence and decides. */
export type Checked = { how: 'found' | 'near' | 'none' | 'ask'; note: string; evidence: Evidence | null };
const GAP = new RegExp(TOPICS[0].test.source, 'gi');
const PERMIT = /\b(sponsor\w*|visas?|work permits?|right to work|(authori[sz]ed|eligible|allowed|legally able) to work|citizen\w*|security clearance)\b/i;
const YEARS = /\b(\d+|two|three|four|five|six|seven|eight|nine|ten|twelve|fifteen|twenty)\+?( ?(-|–|to) ?\d+)?\+? years?\b/i;

const PLACE = /\b(on-?site|hybrid|in[- ]office|days (a|per) week|relocat\w*|based in)\b/i;
const MANAGE = /\b(manag\w*|leading|led|lead|run|hire|hiring)\b.*\b(teams?|people|reports|designers|engineers)\b/i;
const SOFT = /\b(ambigu\w*|communicat\w*|self[- ]?(starter|motivated)|passion\w*|team player|fast[- ]paced|attention to detail|curious|humou?r|proactive|ownership)\b/i;

export function makeChecker({ answer, pick }: ReturnType<typeof makeAnswerer>) {
  return (line: string): Checked => {
    if (PERMIT.test(line)) return { how: 'ask', note: 'My site doesn’t cover work permits.', evidence: pick(['About Sai', 'I am based in Bengaluru']) };
    if (YEARS.test(line)) return { how: 'ask', note: 'My CV has the dates, so check the years for this one there.', evidence: pick(['About Sai', 'I have fourteen']) };
    if (PLACE.test(line)) return { how: 'ask', note: 'I’m open to moving. Ask me about the details.', evidence: pick(['About Sai', 'I am based in Bengaluru']) };
    if (/\bgerman\b/i.test(line)) return { how: 'none', note: '', evidence: pick(['About Sai', 'My German is at beginner level']) };
    if (MANAGE.test(line)) return { how: 'ask', note: 'My site shows mentoring. Ask me about leading a team.', evidence: pick(['JPMorgan Chase', 'Mentored two engineers']) };
    if (SOFT.test(line)) return { how: 'ask', note: 'One sentence can’t show this. Judge it when we talk.', evidence: null };
    const missing = [...new Set(line.match(GAP) ?? [])];
    const rest = line.replace(GAP, ' ').replace(/\bexperience\b/gi, ' '), a = answer(rest), nothing = missing.length ? `Nothing here about ${missing.join(' or ')}.` : '';
    if (a.how === 'none' || (missing.length && a.found.words.length < 2 && a.how !== 'picked')) return { how: 'none', note: nothing || 'Nothing here about this.', evidence: null };
    if (missing.length && /\b(ship|build|develop|native|app)\b/i.test(rest) && !/,|\band\b/i.test(line)) return { how: 'none', note: nothing, evidence: null };
    return { how: a.how === 'words' || missing.length ? 'near' : 'found', note: nothing || (a.how === 'words' ? 'I matched your words, so this may not fit.' : ''), evidence: a.evidence[0] };
  };
}

/** The lines of a job description that ask for something. Only list marks are removed, so numbers stay. */
const MARK = /^\s*(?:[•*·–-]|\d{1,2}[.)])\s+/;
export const jobLines = (text: string) => text.split(/\n|(?<=[.;])\s+(?=[A-Z])/).filter((l) => l.trim())
  .filter((l) => MARK.test(l) || l.trim().split(/\s+/).length > 1).map((l) => l.replace(MARK, '').trim())
  .filter((l) => l && !/^(about|requirements?|responsibilities|what you|who you|benefits|we offer|our )|made-up|:$/i.test(l));

export const SAMPLE_JOB = `Design Engineer, AI tools (a made-up job)
Build AI products that people use every day
Strong front-end skills in React and TypeScript
Grow a design system used by many teams
Evaluate model output and improve its quality
Run research with expert users
Mentor other engineers
Ship a native iOS app in Swift
Fluent German`;
