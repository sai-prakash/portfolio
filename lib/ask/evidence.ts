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
  { key: 'start', test: /\b(visas?|sponsor\w*|work permits?|right to work|notice period|start date|when can (you|he) (start|join)|available from|availability)\b/i, picks: [['About Sai', 'I need visa sponsorship']] },
  { key: 'move', test: /\b(germany|german|berlin|munich|frankfurt|london|uk|united kingdom|dubai|abu dhabi|uae|emirates|mena|middle east|gulf|saudi|riyadh|jeddah|qatar|doha|bahrain|kuwait|oman|egypt|cairo|morocco|europe|eu|amsterdam|dublin|paris|relocat\w*|visa|sponsorship|based in|where (is|are|does) .*(live|based))\b/i, picks: [['About Sai', 'I am based in Bengaluru'], ['About Sai', 'I need visa sponsorship']] },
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
  { key: 'prototype', test: /\b(prototyp\w*|workshops?|0[- ]?(to|-)[- ]?1|zero to one|ambigu\w*)\b/i, picks: [['SAP Labs India', 'Ran workshops'], ['Fuel delivery', 'A developer turned my designs']] },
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
const GAP = new RegExp(`${TOPICS[0].test.source}|\\b(arabic|rtl|kafka|tailwind|monorepos?|multiplayer|webflow|framer|sass|b2b saas|storybook|snowflake|salesforce|healthcare|crypto|blockchain|(millions|thousands) of (daily |active |monthly )*users|consumer products?)\\b`, 'gi');
const PERMIT = /\b(sponsor\w*|visas?|work permits?|right to work|(authori[sz]ed|eligible|allowed|legally able) to work|citizen\w*|security clearance)\b/i;
const YEARS = /\b(\d+|two|three|four|five|six|seven|eight|nine|ten|twelve|fifteen|twenty)\+?( ?(-|–|to) ?\d+)?\+? years?\b/i;
const PLACE = /\b(on-?site|hybrid|in[- ]office|in the office|days (a|per) week|relocat\w*|based in)\b/i;
const MANAGE = /\b(managed?|managing|leading|led|lead|run|hire|hiring)\s+(and \w+ )?(a |an |the )?([\w-]+ ){0,3}(teams?|people|(direct )?reports|designers|engineers)\b/i;
const SOFT = /\b(ambigu\w*|communicat\w*|self[- ]?(starter|motivated)|passion\w*|team player|fast[- ]paced|attention to detail|curious|humou?r|proactive|ownership|initiative|eye for|english|presentation skills)\b/i;

/** A tool the ad names has to be in the sentence I show for it. If it isn't, the answer says so. */
const NAMED = /\b(react|typescript|javascript|next\.?js|node(?:\.?js)?|html|css|python|fastapi|postgres(?:ql)?|figma|mcp|d3|cursor|claude|codex)\b/gi;
const plain = (t: string) => t.toLowerCase().replace(/[^a-z0-9 ]/g, '').replace('postgresql', 'postgres');
const unnamed = (line: string, quote: string) => [...new Map((line.match(NAMED) ?? []).map((w) => [plain(w), w])).entries()].filter(([w]) => !plain(quote).includes(w)).map(([, w]) => w);
/** My counts are of everyone who has used a thing, which is weaker than daily use. */
const DAILY = /\b(use\w*|users?)\b.*\b(every ?day|daily)\b|\b(every ?day|daily)\b.*\b(use\w*|users?)\b/i;

/** Proof for each kind of requirement, picked by hand. The most exact kinds come first, so a line about Figma plugins never gets a sentence about workshops. */
const JP = 'JPMorgan Chase', SAP = 'SAP Labs India', ME = 'About Sai', DATA = 'Golden datasets for AI';
const PROOF: { test: RegExp; picks: Pick[]; near?: true }[] = [
  { test: /\b(lint\w*|audits?|complian\w*|off-system|misuse|consistency gaps?|breaks? the rules|quality bar|governance|enforce)\b/i, picks: [[JP, 'Built a design system compliance check'], [JP, 'Design system errors fell'], [ME, 'My evaluator for AI-written code']] },
  { test: /\bfigma plug-?ins?\b/i, picks: [[JP, 'Over 1,000 designers'], [JP, 'Built a design system compliance check']] },
  { test: /\b(micro-?front-?ends?)\b/i, picks: [[SAP, 'Used micro-frontends']] },
  { test: /\b(mcp|model context protocol|code connect)\b/i, picks: [[JP, 'Wrote the MCP specifications'], [ME, 'I build tooling that helps coding agents']] },
  { test: /\b(design[- ]to[- ]code|hand-?off|design fidelity|deployable|token pipelines?|token transformation)\b/i, picks: [[JP, 'Built a pipeline that converts Figma'], [SAP, 'Built a code-based living style guide']] },
  { test: /\b(evaluat\w*|evals?|hallucinat\w*|guardrails?|model (output|quality)|transparent|trustworthy|checks that catch)\b/i, picks: [[JP, 'Built an evaluator that scores'], [JP, 'Used vector search and a second model'], [ME, 'I led research and interaction design for Liquidity']] },
  { test: /\b(agents?|agentic|agent-driven)\b/i, picks: [[ME, 'I build tooling that helps coding agents'], [JP, 'Set the strategy'], [JP, 'Wrote the MCP specifications']] },
  { test: /\b(cursor|claude|codex|copilot|ai (design|coding|tooling|tools)|ai[- ]assisted|ai fluency)\b/i, picks: [[JP, 'Designed a golden dataset tool'], [ME, 'I work on agent-readable documentation']] },
  { test: /\b(accessib\w*|a11y|wcag|screen readers?|inclusive)\b/i, picks: [['This site', 'So this site publishes'], [JP, 'React, TypeScript, Next.js']] },
  { test: /\b(degree|bachelor\w*|master\w*|university)\b/i, picks: [[ME, 'I hold a']] },
  { test: /\bmentor\w*|\bcoach\w*/i, picks: [[JP, 'Mentored two engineers']] },
  { test: /\b(documentation|documenting|guidelines|playbooks?)\b/i, picks: [[ME, 'I work on agent-readable documentation'], [SAP, 'Built a code-based living style guide']] },
  { test: /\b(user research|research|interviews?|usability|user needs|user[- ]cent(e?)red|user flows)\b/i, picks: [[JP, 'Observed five operations staff'], ['Tyre ordering portal', 'I visited a few dealers'], [JP, 'Led research and interaction design']] },
  { test: /\b(workshops?|training sessions?|facilitat\w*)\b/i, picks: [[SAP, 'Ran workshops']] },
  { test: /\b(design systems?|component librar\w*|components?|design tokens?|tokens?|patterns)\b/i, picks: [[SAP, 'Built a code-based living style guide'], [JP, 'Built a design system compliance check'], [SAP, 'Built and ran the internal platform']] },
  { test: /\b(adopt\w*|other teams|multiple teams|many teams|across teams|wide customer reach|people use|used by|enablement)\b/i, picks: [[JP, 'Over 1,000 designers'], [DATA, '15+ GenAI projects use the tool'], [SAP, 'Live in four weeks']] },
  { test: /\b(offline|tablet|mobile|ios|android)\b/i, picks: [[SAP, 'Led design through beta'], [ME, 'It reads web, iOS and Android code']] },
  { test: /\b(data ?vi[sz]\w*|visuali[sz]ation|charts?|d3|dashboards?|real[- ]time|performance|performant)\b/i, picks: [[SAP, 'Built real-time dashboards'], [SAP, 'Redesigned the dealer portal']] },
  { test: /\b(back[- ]?end|python|fastapi|postgres\w*|databases?|full[- ]?stack|node(\.js)?|architecture decisions)\b/i, picks: [[JP, 'After large scans stalled'], [JP, 'React, TypeScript, Next.js']] },
  { test: /\b(react|typescript|javascript|next\.?js|html|css|front[- ]?end)\b/i, picks: [[JP, 'React, TypeScript, Next.js'], [JP, 'Designed a golden dataset tool'], [SAP, 'Designed a platform for sharing']] },
  { test: /\b(prototyp\w*|0[- ]?(to|-)[- ]?1|zero to one)\b/i, picks: [[JP, 'Built an SDK, API and playground'], [SAP, 'Built working AR and VR']] },
  { test: /\b(llms?|gen ?ai|generative|ai[- ]powered|ai (products?|experiences?|systems?|workflows?|features?)|rag|prompts?|intelligent)\b/i, picks: [[ME, 'The tool extracts answers'], [JP, 'Used vector search and a second model'], [ME, 'I led research and interaction design for Liquidity']] },
  { test: /\b(strateg\w*|influenc\w*|vision|roadmap)\b/i, picks: [[JP, 'Set the strategy'], ['Story library', 'There was a leaderboard']] },
  { test: /\b(collaborat\w*|cross[- ]functional|partner|stakeholders?|work (closely )?with|product managers?)\b/i, picks: [[SAP, 'Worked as the link'], [JP, 'Led research and interaction design']] },
  { test: /\b(production|shipp?(ed|ing)?|launch\w*|end[- ]to[- ]end|from concept|high-impact)\b/i, picks: [[DATA, '15+ GenAI projects use the tool'], [SAP, 'Live in four weeks'], [JP, 'Average time from intake']] },
  { test: /\b(cod(e|ed|ing)|program\w*|software|technical (skills?|lead\w*|depth))\b/i, picks: [[JP, 'Designed a golden dataset tool'], [ME, 'I built its PDF viewer']] },
  { test: /\b(ar|vr|xr|augmented|virtual reality)\b/i, picks: [[SAP, 'Built working AR and VR']] },
];

export function makeChecker({ pick }: ReturnType<typeof makeAnswerer>) {
  /** `used` counts how often a sentence has appeared, so a long ad doesn't get the same one again and again. */
  return (line: string, used: Map<string, number> = new Map()): Checked => {
    if (PERMIT.test(line)) return { how: 'ask', note: '', evidence: pick([ME, 'I need visa sponsorship']) };
    if (YEARS.test(line)) return { how: 'ask', note: 'Please check the dates in my CV.', evidence: pick([ME, 'I have fourteen']) };
    if (PLACE.test(line)) return { how: 'ask', note: 'I’m open to moving. Ask me about the details.', evidence: pick([ME, 'I am based in Bengaluru']) };
    if (/\bgerman\b/i.test(line)) return { how: 'none', note: '', evidence: pick([ME, 'My German is at beginner level']) };
    const missing = [...new Set((line.match(GAP) ?? []).map((w) => w.trim()))], rest = line.replace(GAP, ' '), nothing = missing.length ? `Nothing here about ${missing.join(' or ')}.` : '';
    const kinds = PROOF.filter((k) => k.test.test(rest)), exact = kinds.length && PROOF.indexOf(kinds[0]) < 16;
    if (MANAGE.test(line)) return { how: 'ask', note: 'My site shows mentoring. Ask me about leading a team.', evidence: pick([JP, 'Mentored two engineers']) };
    if (SOFT.test(line) && !exact) return { how: 'ask', note: 'One sentence can’t show this. Judge it when we talk.', evidence: null };
    const all = kinds.slice(0, 2).flatMap((k) => k.picks.map(pick)).filter((e) => e !== null).sort((x, y) => unnamed(line, x.quote).length - unnamed(line, y.quote).length);
    const fewest = all.length ? unnamed(line, all[0].quote).length : 0, fits = all.filter((e) => unnamed(line, e.quote).length === fewest), one = fits.find((e) => !used.get(e.quote)) ?? [...fits].sort((x, y) => used.get(x.quote)! - used.get(y.quote)!)[0];
    /* A named thing I don't have is a gap, unless the line also asks for something I can show. */
    if (!one || (missing.length && !/,|\band\b|\bor\b/i.test(line))) return { how: 'none', note: nothing || 'Nothing here about this.', evidence: null };
    used.set(one.quote, (used.get(one.quote) ?? 0) + 1);
    const silent = unnamed(line, one.quote), notes = [nothing, silent.length && `This doesn’t mention ${silent.join(' or ')}.`, DAILY.test(line) && 'I can’t show daily use.'].filter(Boolean);
    return { how: notes.length ? 'near' : 'found', note: notes.join(' '), evidence: one };
  };
}

/** The lines of a job description that ask for something. Only list marks are removed, so numbers stay. */
const MARK = /^\s*(?:[•*·–-]|\d{1,2}[.)])\s+/;
export const jobLines = (text: string) => text.split(/\n|(?<=[.;])\s+(?=[A-Z])/).filter((l) => l.trim())
  .filter((l) => MARK.test(l) || l.trim().split(/\s+/).length > 1).map((l) => l.replace(MARK, '').trim())
  .filter((l) => l && !/^(about|requirements?|responsibilities|what you|who you|benefits|we offer|our )|\b(health insurance|holidays?|paid time off|pto|pension|salary|equity|stipend|gym|perks)\b|made-up|:$/i.test(l));

export const SAMPLE_JOB = `Design Engineer, AI tools (a made-up job)
Build AI products that people use every day
Strong front-end skills in React and TypeScript
Grow a design system used by many teams
Evaluate model output and improve its quality
Run research with expert users
Mentor other engineers
Ship a native iOS app in Swift
Fluent German`;
