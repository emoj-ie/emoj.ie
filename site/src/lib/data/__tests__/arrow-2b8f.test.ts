import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { expect, it } from 'vitest';

// Unicode names U+2B8F anticlockwise; OpenMoji draws it clockwise.
it('keeps the mirrored picture for the anticlockwise U arrow', () => {
  const file = fileURLToPath(new URL('../../../../../assets/emoji/base/2B8F.svg', import.meta.url));
  const svg = readFileSync(file, 'utf8');
  expect(svg.match(/<g id="(color|line)" transform="matrix\(-1 0 0 1 72 0\)">/g)).toHaveLength(2);
});
