type Line = { need: string; how: 'found' | 'near' | 'none' | 'ask' };
const short = (s: string) => s.length > 90 ? `${s.slice(0, 88).replace(/\s+\S*$/, '')}…` : s;
/** A draft the visitor can send as it is. Some mail apps cut long links, so it keeps the first few lines of each kind. */
export function jobEmail(to: string, lines: Line[]) {
  const some = (title: string, of: Line[]) => of.length ? `${title}\n${of.slice(0, 5).map((l) => `- ${short(l.need)}`).join('\n')}${of.length > 5 ? `\n- and ${of.length - 5} more` : ''}\n\n` : '';
  const body = `Hi Sai,\n\nI checked your work against our role.\n\n${some('Your site shows related work for:', lines.filter((l) => l.how === 'found' || l.how === 'near'))}${some('I’d like to ask you about:', lines.filter((l) => l.how === 'ask' || l.how === 'none'))}Can we talk this week or next?\n`;
  return `mailto:${to}?subject=${encodeURIComponent('Your work and our role')}&body=${encodeURIComponent(body)}`;
}
