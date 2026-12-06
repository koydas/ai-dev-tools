// Objective: detect drift in vendored ADR skills without modifying consumer files.
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const canonical = fileURLToPath(new URL('../skill-kit/new-adr/SKILL.md', import.meta.url));

export function checkSkill(root, { shared = false, portableOnly = false } = {}) {
  const dir = join(root, portableOnly ? '.agents' : '.claude', 'skills', 'new-adr');
  const expected = readFileSync(canonical);
  const source = expected.toString('utf8');
  if (!/^---\nname: new-adr\ndescription: .+\n---\n/.test(source) ||
      !source.includes('(references/repo-policy.md)')) {
    throw new Error('Invalid canonical skill metadata or policy link');
  }
  const actual = readFileSync(join(dir, 'SKILL.md'));
  if (!expected.equals(actual)) throw new Error('new-adr: canonical skill drift');
  const policy = readFileSync(join(dir, 'references', 'repo-policy.md'));
  if (!policy.toString('utf8').trim()) {
    throw new Error('new-adr: empty repository policy');
  }
  if (shared && !portableOnly) {
    const portable = join(root, '.agents', 'skills', 'new-adr');
    if (!expected.equals(readFileSync(join(portable, 'SKILL.md')))) throw new Error('new-adr: shared skill drift');
    if (!policy.equals(readFileSync(join(portable, 'references', 'repo-policy.md')))) throw new Error('new-adr: shared policy drift');
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const [root, flag, ...extra] = process.argv.slice(2);
    if (!root || extra.length || (flag && !['--shared', '--portable-only'].includes(flag))) throw new Error('Usage: node scripts/check-skill-kit.mjs <consumer-root> [--shared|--portable-only]');
    checkSkill(resolve(root), { shared: flag === '--shared', portableOnly: flag === '--portable-only' });
    console.log('PASS: new-adr matches canonical source and has a local policy' + (flag === '--shared' ? ' in both locations' : ''));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
