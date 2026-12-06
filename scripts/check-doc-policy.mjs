// Read-only verification of the versioned documentation policy and Claude import.
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const canonical = new URL('../rules/documentation-sync.md', import.meta.url);

export function checkDocPolicy(root) {
  const expected = readFileSync(canonical, 'utf8').trim();
  const agents = readFileSync(join(root, 'AGENTS.md'), 'utf8');
  const claude = readFileSync(join(root, 'CLAUDE.md'), 'utf8');
  if (agents.split(expected).length !== 2) throw new Error('Missing, drifted or duplicated documentation policy');
  if (!/^@AGENTS\.md\s*$/m.test(claude)) throw new Error('Missing Claude AGENTS.md import');
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    if (process.argv.length !== 3) throw new Error('Usage: node scripts/check-doc-policy.mjs <repo-root>');
    checkDocPolicy(resolve(process.argv[2]));
    console.log('PASS: documentation policy and Claude import');
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
