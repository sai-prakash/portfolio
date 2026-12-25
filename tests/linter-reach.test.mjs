import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('The 1,000 designers belong to the Figma plugin, and the count stays cumulative', () => {
  for (const file of ['content/work/design-system-checks.mdx', 'app/(site)/cv/page.tsx', 'content/about.json']) {
    const source = readFileSync(file, 'utf8').replace(/\s+/g, ' ');
    assert.doesNotMatch(source, /\bdesigners (?:now |currently )?(?:use|are using)\b/i, file);
    assert.match(source, /1,000 designers have used the Figma plugin since launch/i, file);
  }
});
