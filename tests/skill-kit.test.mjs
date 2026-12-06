// Exercise the read-only checker against isolated, disposable consumer directories.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, copyFileSync, rmSync, cpSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { checkSkill } from '../scripts/check-skill-kit.mjs';

function fixture(t) {
  const root = mkdtempSync(join(tmpdir(), 'skill-kit-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const dir = join(root, '.claude', 'skills', 'new-adr');
  mkdirSync(join(dir, 'references'), { recursive: true });
  copyFileSync(new URL('../skill-kit/new-adr/SKILL.md', import.meta.url), join(dir, 'SKILL.md'));
  return { root, dir, policy: join(dir, 'references', 'repo-policy.md') };
}

test('matching skill and local policy pass', t => {
  const f = fixture(t);
  writeFileSync(f.policy, '# Local policy');
  assert.doesNotThrow(() => checkSkill(f.root));
});
test('modified skill fails', t => {
  const f = fixture(t);
  writeFileSync(f.policy, '# Local policy');
  writeFileSync(join(f.dir, 'SKILL.md'), 'drift');
  assert.throws(() => checkSkill(f.root), /drift/);
});
test('missing policy fails', t => {
  const f = fixture(t);
  assert.throws(() => checkSkill(f.root), /ENOENT/);
});
test('empty policy fails', t => {
  const f = fixture(t);
  writeFileSync(f.policy, '  ');
  assert.throws(() => checkSkill(f.root), /empty/);
});

test('shared discovery copy matches both skill and local policy', t => {
  const f = fixture(t);
  writeFileSync(f.policy, '# Local policy');
  const shared = join(f.root, '.agents', 'skills', 'new-adr');
  mkdirSync(join(shared, '..'), { recursive: true });
  cpSync(f.dir, shared, { recursive: true });
  assert.doesNotThrow(() => checkSkill(f.root, { shared: true }));
  writeFileSync(join(shared, 'references', 'repo-policy.md'), 'drift');
  assert.throws(() => checkSkill(f.root, { shared: true }), /shared policy drift/);
});
test('shared discovery fails when mirror is absent', t => {
  const f = fixture(t);
  writeFileSync(f.policy, '# Local policy');
  assert.throws(() => checkSkill(f.root, { shared: true }), /ENOENT/);
});

test('portable-only skill needs no Claude directory', t => {
  const f = fixture(t);
  writeFileSync(f.policy, '# Local policy');
  const shared = join(f.root, '.agents', 'skills', 'new-adr');
  mkdirSync(join(shared, '..'), { recursive: true });
  cpSync(f.dir, shared, { recursive: true });
  rmSync(join(f.root, '.claude'), { recursive: true, force: true });
  assert.doesNotThrow(() => checkSkill(f.root, { portableOnly: true }));
});
