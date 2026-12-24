/* Moving a theme through four systems. A theme is four files. Copying them one at a time leaves
   a system half finished in between. Sending them as one package can't. */
export const THEMES = { Slate: '#3d4f66', Forest: '#1f6b4a', Plum: '#7a3b69' } as const;
export type Theme = keyof typeof THEMES;
export const FILES = ['colours', 'header', 'buttons', 'charts'] as const;
export type FileName = (typeof FILES)[number];
export const NAMES = ['Development', 'Test', 'Staging', 'Production'] as const;
export type System = Record<FileName, Theme>;

const all = (theme: Theme): System => ({ colours: theme, header: theme, buttons: theme, charts: theme });
export const START: System[] = NAMES.map(() => all('Slate'));

/** Changes happen in Development. The other three systems don't know yet. */
export function edit(systems: System[], theme: Theme): System[] {
  return systems.map((s, i) => (i === 0 ? all(theme) : s));
}

/** By hand: finds the next file that is out of date and copies only that one. */
export function copyNextFile(systems: System[]): System[] {
  const [source] = systems;
  const system = systems.findIndex((s) => FILES.some((f) => s[f] !== source[f]));
  const file = FILES.find((f) => systems[system]?.[f] !== source[f]);
  if (system < 0 || !file) return systems;
  return systems.map((s, i) => (i === system ? { ...s, [file]: source[file] } : s));
}

/** As a package: every file moves together, or none do. */
export function send(systems: System[], to: number[]): System[] {
  const [source] = systems;
  return systems.map((s, i) => (to.includes(i) ? { ...source } : s));
}

export const isMixed = (s: System) => new Set(Object.values(s)).size > 1;
export const isCurrent = (s: System, source: System) => FILES.every((f) => s[f] === source[f]);
export const filesLeft = (systems: System[]) => systems.reduce((n, s) => n + FILES.filter((f) => s[f] !== systems[0][f]).length, 0);
