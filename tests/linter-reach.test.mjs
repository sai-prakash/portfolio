import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('Linter reach stays cumulative across case metadata, CV and guide', () => {
  const files = ['content/work/design-system-checks.mdx', 'app/(site)/cv/page.tsx', 'content/about.json'];
  for (const file of files) {
    const source = readFileSync(file, 'utf8').replace(/\s+/g, ' ');
    assert.doesNotMatch(source, /\bdesigners (?:now |currently )?(?:use|are using) (?:it|the linter)\b/i, file);
    if (!file.endsWith('.json')) {
      assert.match(source, /1,000\+? designers have used (?:it|the linter) since launch/i, file);
    }
  }
});
