import assert from 'node:assert/strict';
import test from 'node:test';

import { nodeVersionSatisfies, parseVersionTuple } from '../utils/ci/run-local-ci.mjs';

test('parseVersionTuple rejects trailing garbage', () => {
  assert.equal(parseVersionTuple('22garbage'), null);
  assert.equal(parseVersionTuple('v22.1.0-extra'), null);
});

test('nodeVersionSatisfies fails closed on malformed comparator targets', () => {
  assert.equal(nodeVersionSatisfies('22.0.0', '>=22garbage'), false);
  assert.equal(nodeVersionSatisfies('22.0.0', '>=22 || >=22garbage'), true);
  assert.equal(nodeVersionSatisfies('22.0.0', '>=22garbage || >=23'), false);
});

test('caret ranges bound to the same major (the engines policy shape)', () => {
  const range = '^24.15.0 || >=26.0.0';
  assert.equal(nodeVersionSatisfies('24.14.9', range), false);
  assert.equal(nodeVersionSatisfies('24.15.0', range), true);
  assert.equal(nodeVersionSatisfies('24.999.999', range), true);
  assert.equal(nodeVersionSatisfies('25.0.0', range), false);
  assert.equal(nodeVersionSatisfies('26.0.0', range), true);
  assert.equal(nodeVersionSatisfies('27.1.2', range), true);
  assert.equal(nodeVersionSatisfies('^garbage', '^24.15.0'), false);
  assert.equal(nodeVersionSatisfies('24.15.0', '^24garbage'), false);
});
