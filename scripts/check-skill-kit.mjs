// Objective: detect drift in vendored ADR skills without modifying consumer files.
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const canonical = fileURLToPath(new URL('../skill-kit/new-adr/SKILL.md', import.meta.url));

export function checkSkill(root) {
  const dir = join(root, '.claude', 'skills', 'new-adr');
  const expected = readFileSync(canonical);
  const source = expected.toString('utf8');
  if (!/^---\nname: new-adr\ndescription: .+\n---\n/.test(source) ||
      !source.includes('(references/repo-policy.md)')) {
    throw new Error('Invalid canonical skill metadata or policy link');
  }
  const actual = readFileSync(join(dir, 'SKILL.md'));
  if (!expected.equals(actual)) throw new Error('new-adr: canonical skill drift');
  if (!readFileSync(join(dir, 'references', 'repo-policy.md'), 'utf8').trim()) {
    throw new Error('new-adr: empty repository policy');
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    if (process.argv.length !== 3) throw new Error('Usage: node scripts/check-skill-kit.mjs <consumer-root>');
    checkSkill(resolve(process.argv[2]));
    console.log('PASS: new-adr matches canonical source and has a local policy');
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
