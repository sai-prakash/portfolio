import fs from 'node:fs';
import path from 'node:path';

/** The real code that draws my face, read when the site is built, so what you see is what runs. */
export const source = () => fs.readFileSync(path.join(process.cwd(), 'components/story/bars.ts'), 'utf8').replace(/^\/\/.*$/gm, '').replace(/\s+/g, ' ').trim() + ' ';
