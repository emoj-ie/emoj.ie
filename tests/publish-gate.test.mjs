import assert from 'node:assert/strict';
import test from 'node:test';

import { missingRequiredChecks } from '../utils/ci/publish-local-ci.mjs';

const pass = (name) => ({ name, status: 'pass' });
const ALL = [
  'clean-checkout',
  'exact-head-sha',
  'no-hosted-ci',
  'node-version-pin',
  'dependency-install',
  'data-validate',
  'dependency-audit',
  'playwright-browsers',
  'astro-build',
  'links-and-sitemaps',
  'vitest',
  'playwright-built-output',
  'lighthouse-budget',
  'search-index-budget',
  'accessibility',
  'screenshots',
  'evidence-manifest',
];

test('a manifest with every required check passing publishes clean', () => {
  assert.deepEqual(missingRequiredChecks({ checks: ALL.map(pass) }), []);
});

test('a "passing" manifest that never ran the lighthouse budget is refused', () => {
  const checks = ALL.filter((n) => n !== 'lighthouse-budget').map(pass);
  assert.deepEqual(missingRequiredChecks({ checks }), ['lighthouse-budget']);
});

test('a required check present but not passing still blocks', () => {
  const checks = ALL.map((n) => (n === 'vitest' ? { name: n, status: 'fail' } : pass(n)));
  assert.deepEqual(missingRequiredChecks({ checks }), ['vitest']);
});
