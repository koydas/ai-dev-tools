# Documentation sync

The [canonical rule](../rules/documentation-sync.md) is always loaded in local Claude Code installations. The portable source is root `AGENTS.md`: vendor the managed block verbatim for Codex, Qwen Code, cloud sessions and other compatible agents. For Claude Code, root `CLAUDE.md` imports it via `@AGENTS.md`; that import is an adapter, not a model requirement. Preserve all existing local instructions; narrower local conventions still win. No runtime network fetch is needed.

Builders assess impact against the final diff and update the affected docs in the same patch. `doc-builder` supports specialized documentation authoring. Reviewers independently check relevant documentation and treat missing updates or skipped impact checks as blocking. The normal human merge gate still applies.

Report `UPDATED — paths`, `N/A — concrete reason`, or `BLOCKED — reason`. Do not create documentation churn for internal changes with no documented impact. This is a semantic review, not a deterministic proof that content is current.

## Adoption and drift

Copy the marked canonical block into the consumer's existing `AGENTS.md` (create it if absent); ensure a standalone `@AGENTS.md` import in `CLAUDE.md`. Verify from a matching toolbox checkout:

```sh
node scripts/check-doc-policy.mjs /path/to/consumer
```

The checker does not modify files; it verifies the exact managed block and Claude import. Use `--policy-only` to validate the portable policy without a Claude adapter. New repos should adopt both files when initialized. Changes to the canonical rule are distributed in reviewed consumer PRs.

Local installations receive the rule at next session via the linked rules directory. Refresh installed plugin agents after upgrading, or run `node scripts/sync-claude.mjs` for copied agents. Cloud setup remains unchanged.

## Model independence

The rule has no model, API, token, shell-tool name or provider dependency. Codex and Qwen Code read `AGENTS.md`; Claude Code can use the import. Other harnesses must supply the file as project instructions; a raw model API or standalone chat does not automatically read repositories. File access and tool permissions are still required to execute the rule. This is static compatibility, not a claim that every model follows it equally. See [portability](portability.md).
