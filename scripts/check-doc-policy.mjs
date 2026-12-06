// Read-only verification of the versioned documentation policy and optional Claude adapter.
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const canonical = new URL('../rules/documentation-sync.md', import.meta.url);

export function checkDocPolicy(root, { claudeAdapter = true } = {}) {
  const expected = readFileSync(canonical, 'utf8').trim();
  const agents = readFileSync(join(root, 'AGENTS.md'), 'utf8');
  if (agents.split(expected).length !== 2) throw new Error('Missing, drifted or duplicated documentation policy');
  if (claudeAdapter && !/^@AGENTS\.md\s*$/m.test(readFileSync(join(root, 'CLAUDE.md'), 'utf8'))) throw new Error('Missing Claude AGENTS.md import');
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const [root, flag, ...extra] = process.argv.slice(2);
    if (!root || extra.length || (flag && flag !== '--policy-only')) throw new Error('Usage: node scripts/check-doc-policy.mjs <repo-root> [--policy-only]');
    const claudeAdapter = flag !== '--policy-only';
    checkDocPolicy(resolve(root), { claudeAdapter });
    console.log('PASS: documentation policy' + (claudeAdapter ? ' and Claude import' : ''));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
