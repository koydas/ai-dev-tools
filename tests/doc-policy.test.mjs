// Disposable fixtures verify exact policy and import, without touching real repos.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { checkDocPolicy } from '../scripts/check-doc-policy.mjs';

const policy = readFileSync(new URL('../rules/documentation-sync.md', import.meta.url), 'utf8');
function fixture(t, agents, claude = '@AGENTS.md\n') {
  const root = mkdtempSync(join(tmpdir(), 'doc-policy-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  writeFileSync(join(root, 'AGENTS.md'), agents);
  writeFileSync(join(root, 'CLAUDE.md'), claude);
  return root;
}
test('preserves local instructions', t => {
  assert.doesNotThrow(() => checkDocPolicy(fixture(t, '# Local\n\n' + policy)));
});
test('rejects drift', t => {
  assert.throws(() => checkDocPolicy(fixture(t, policy.replace('required', 'optional'))), /drifted/);
});
test('rejects duplication', t => {
  assert.throws(() => checkDocPolicy(fixture(t, policy + policy)), /duplicated/);
});
test('rejects missing import', t => {
  assert.throws(() => checkDocPolicy(fixture(t, policy, '# Claude')), /import/);
});

test('provider-neutral policy does not require CLAUDE.md', t => {
  const root = fixture(t, policy);
  rmSync(join(root, 'CLAUDE.md'));
  assert.doesNotThrow(() => checkDocPolicy(root, { claudeAdapter: false }));
});
