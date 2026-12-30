// Where someone came from, and who that suggests they are. Worked out in the browser and kept there.
export type Who = 'manager' | 'recruiter' | 'maker' | 'curious';
export const host = (referrer: string, own: string) => { try { const h = new URL(referrer).hostname.replace(/^www\./, ''); return h && h !== own.replace(/^www\./, '') ? h : ''; } catch { return ''; } };
export const guess = (from: string): Who | '' => /linkedin|xing|lever|greenhouse|ashby|workday|indeed/.test(from) ? 'recruiter' : /github|codepen|dribbble|figma|news\.ycombinator/.test(from) ? 'maker' : '';
