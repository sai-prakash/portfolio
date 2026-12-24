/* Server only. Reads the code an example is running, straight from the file, so it can't be a tidied copy. */
import fs from 'node:fs';
import path from 'node:path';
import { DEMOS, type DemoName } from '../demos/registry';
import { site } from '@/lib/site';

export type Source = { file: string; code: string; href: string };

export function readSource(file: string, names: readonly string[]): Source {
  const text = fs.readFileSync(path.join(process.cwd(), file), 'utf8');
  let first = 0;
  const parts = names.map((name) => {
    const m = text.match(new RegExp(`(?:^/\\*\\*(?:(?!\\*/)[\\s\\S])*\\*/\\n)?^export function ${name}\\b[\\s\\S]*?^}$`, 'm'));
    if (!m) throw new Error(`${file} has no exported function called ${name}`);
    first ||= text.slice(0, m.index).split('\n').length;
    return m[0].replace(/^export /gm, '');
  });
  const revision = process.env.VERCEL_GIT_COMMIT_SHA || 'main';
  return { file, code: parts.join('\n\n'), href: `${site.github}/portfolio/blob/${revision}/${file}#L${first}` };
}

export function workFor(name: string): Source | undefined {
  const demo = DEMOS[name as DemoName];
  return demo && 'show' in demo ? readSource(demo.source, demo.show) : undefined;
}
