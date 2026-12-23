// The summary on Home, and the CV lines it is checked against. One number is wrong on purpose.
// tests/summary.test.mjs fails if a quoted line stops matching the CV.
export type Claim = { id: string; before: string; says: string; quote: [string, string, string]; right?: { struck: string; now: string } };

export const CLAIMS: Claim[] = [
  { id: 'linter', before: 'Sai built a design linter that ', says: '1,000 designers', quote: ['More than ', '1,000 designers', ' now use it'] },
  { id: 'promptforge', before: ' use. PromptForge, his document review tool, cut processing from ', says: '90 minutes to 20', quote: ['Processing fell from ', '90 minutes to 20', ' per document.'] },
  { id: 'liquidity', before: '. Liquidity Co-Pilot cut a recurring task from ', says: '90 minutes to 37', quote: ['A recurring task fell from ', '218 minutes to 37', '.'], right: { struck: '90', now: '218 minutes to 37' } },
];
export const END = '.';
