// A breaking change to one component, and everything needed to survive it: the two versions of its spec,
// a checker that finds broken uses in source code, a migration that stops when it isn't sure, and a way back.
// The component is real and rendered on the page. The two apps using it are invented.

export const V1 = { version: 1, prop: 'tone', values: ['info', 'success', 'warning', 'danger'] } as const;
export const V2 = { version: 2, prop: 'status', values: ['info', 'success', 'waiting', 'failed', 'blocked'] } as const;
export type Spec = typeof V1 | typeof V2;
export type Status = (typeof V2.values)[number];

/** What an agent reads first. Generated from the spec, so it changes in the same commit as the component. */
export const registryLine = (s: Spec) => `Badge v${s.version}. A short state, always in words. ${s.prop}: ${s.values.join(' | ')}`;

export type App = { file: string; team: string; code: string };
export const APPS: App[] = [
  { file: 'payments/Row.tsx', team: 'Payments, written by hand', code: '<Badge tone="success">Paid</Badge>\n<Badge tone="warning">Waiting for approval</Badge>\n<Badge tone="danger">Card declined</Badge>' },
  { file: 'onboarding/Checklist.tsx', team: 'Onboarding, written by an agent', code: '<Badge tone="info">Draft</Badge>\n<Badge tone="danger">Waiting on legal</Badge>\n<Badge tone={step.tone}>{step.name}</Badge>' },
];

export type Use = { file: string; line: number; source: string; prop: string | null; value: string | null; dynamic: boolean; text: string };

/** Finds each Badge in a file. One Badge per line keeps the example readable; it is not a general JSX parser. */
export function uses(app: App): Use[] {
  return app.code.split('\n').flatMap((source, line) => {
    const m = source.match(/^\s*<Badge(?: (\w+)=(?:"([^"]*)"|\{([^}]*)\}))?>(.*)<\/Badge>$/);
    return m ? [{ file: app.file, line, source, prop: m[1] ?? null, value: m[2] ?? m[3] ?? null, dynamic: m[3] !== undefined, text: m[4] }] : [];
  });
}

export type Problem = Use & { why: string };
export function check(apps: App[], spec: Spec): Problem[] {
  return apps.flatMap(uses).flatMap((u) => {
    if (u.prop !== spec.prop) return [{ ...u, why: u.prop ? `Badge v${spec.version} has no “${u.prop}” prop` : `Badge needs a ${spec.prop}` }];
    return u.dynamic || (spec.values as readonly string[]).includes(u.value!) ? [] : [{ ...u, why: `“${u.value}” is not a ${spec.prop}` }];
  });
}

// “danger” is missing on purpose. Version 1 used it for two different things, and only the owner knows which.
const SURE: Record<string, Status> = { info: 'info', success: 'success', warning: 'waiting' };

export type Decision = Use & { question: string; options: { label: string; code: string }[] };
const write = (u: Use, value: string) => u.source.replace(/ \w+=(?:"[^"]*"|\{[^}]*\})/, ` status=${value}`);

/** Moves what it can prove and returns the rest as questions. It never guesses. */
export function migrate(apps: App[]): { apps: App[]; moved: number; questions: Decision[] } {
  let moved = 0;
  const questions: Decision[] = [];
  const next = apps.map((app) => {
    const lines = app.code.split('\n');
    for (const u of uses(app)) {
      if (u.prop !== 'tone') continue;
      if (!u.dynamic && u.value && Object.hasOwn(SURE, u.value)) { lines[u.line] = write(u, `"${SURE[u.value]}"`); moved++; }
      else if (u.dynamic) questions.push({ ...u, question: 'This value is only known when the app runs. Where should it be translated?', options: [{ label: 'In this app', code: write(u, '{toStatus(step.tone)}') }, { label: 'In its data', code: write(u, '{step.status}') }] });
      else questions.push({ ...u, question: `“${u.text}” used danger. What did it mean?`, options: [{ label: 'It failed', code: write(u, '"failed"') }, { label: 'It is blocked', code: write(u, '"blocked"') }] });
    }
    return { ...app, code: lines.join('\n') };
  });
  return { apps: next, moved, questions };
}

export function answer(apps: App[], q: Decision, code: string): App[] {
  return apps.map((app) => (app.file === q.file ? { ...app, code: app.code.split('\n').map((l, i) => (i === q.line ? code : l)).join('\n') } : app));
}
