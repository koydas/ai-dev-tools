# Documentation sync

The [canonical rule](../rules/documentation-sync.md) is always loaded in local Claude Code installations. For Codex, cloud sessions and repos not using the plugin, vendor its managed block verbatim into root `AGENTS.md` and ensure root `CLAUDE.md` imports it via `@AGENTS.md`. Preserve all existing local instructions; narrower local conventions still win. No runtime network fetch is needed.

Builders assess impact against the final diff and update the affected docs in the same patch. `doc-builder` supports specialized documentation authoring. Reviewers independently check relevant documentation and treat missing updates or skipped impact checks as blocking. The normal human merge gate still applies.

Report `UPDATED — paths`, `N/A — concrete reason`, or `BLOCKED — reason`. Do not create documentation churn for internal changes with no documented impact. This is a semantic review, not a deterministic proof that content is current.

## Adoption and drift

Copy the marked canonical block into the consumer's existing `AGENTS.md` (create it if absent); ensure a standalone `@AGENTS.md` import in `CLAUDE.md`. Verify from a matching toolbox checkout:

```sh
node scripts/check-doc-policy.mjs /path/to/consumer
```

The checker does not modify files; it verifies the exact managed block and Claude import. New repos should adopt both files when initialized. Changes to the canonical rule are distributed in reviewed consumer PRs.

Local installations receive the rule at next session via the linked rules directory. Refresh installed plugin agents after upgrading, or run `node scripts/sync-claude.mjs` for copied agents. Cloud setup remains unchanged.
