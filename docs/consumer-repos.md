# Consumer repositories

How a repository adopts ai-dev-tools and keeps its own procedures. Decision: [ADR-018](adr/ADR-018-consumer-repo-adoption.md). Distribution mechanics: [ADR-013](adr/ADR-013-plugin-distribution-and-script-paths.md).

## Layers

```mermaid
flowchart TB
    subgraph tb["ai-dev-tools (plugin) — generic"]
        cmd["commands/ + agents/<br/>/pr-review · /pr-fixer · /ac-check · …"]
    end
    subgraph repo["consumer repo — specific"]
        set[".claude/settings.json<br/>declares the plugin"]
        rules["CLAUDE.md / AGENTS.md<br/>invariants, conventions (always loaded)"]
        skills[".claude/skills/*/SKILL.md<br/>procedures (on demand)"]
    end
    set -- enables --> tb
    cmd -. "discovers checks from" .-> rules
    rules --> S(("Claude Code<br/>session"))
    skills -- "loaded by description" --> S
    cmd --> S
```

Narrowest wins: a repo rule or skill overrides a toolbox default.

## Local vs cloud

```mermaid
flowchart LR
    subgraph local["Local CLI"]
        L1["trust folder"] --> L2["plugin install offered<br/>(settings.json)"] --> L3["/ai-dev-tools:pr-review"]
    end
    subgraph cloud["claude.ai/code"]
        C1["environment setup script"] --> C2["git clone ai-dev-tools<br/>+ sync-claude.mjs"] --> C3["~/.claude/commands<br/>/pr-review (no prefix)"]
    end
```

Cloud sessions do not install repository-declared plugins, so the setup script is the only path there (README → *Use from another repository*). In a multi-repository session, `CLAUDE.md` and skills of every repo load; hooks and permissions do not.

## Adopting it in a repo

1. Copy the two keys of ADR-013 §2 into `.claude/settings.json`.
2. Put invariants in `CLAUDE.md` / `AGENTS.md`; put multi-step procedures in `.claude/skills/<name>/SKILL.md` (`name` + `description`).
3. Add a `## Toolbox` section to `CLAUDE.md` and a `docs/claude-code.md`; record an ADR if the repo has an ADR practice.

## Mandatory documentation sync

Every owned consumer repository keeps the [documentation-sync policy](../rules/documentation-sync.md) as a managed block in root `AGENTS.md`; Claude Code imports that file through `@AGENTS.md` in root `CLAUDE.md`. This is an invariant, not an on-demand skill. It works without a plugin or network and preserves local rules. See [documentation sync](documentation-sync.md) for verification and rollout.

See [model and harness portability](portability.md) for Codex, Qwen and generic model integrations.

## Shared skill templates (pilot)

The `skill-kit/` directory contains maintainer-side templates, not plugin-discovered skills. ADR-018 still applies: the runtime skill and repository policy are committed in the consumer, so local and cloud sessions work without fetching the toolbox.

For the `new-adr` pilot, choose a specific ai-dev-tools revision, then from that checkout:

```sh
mkdir -p "$CONSUMER/.claude/skills/new-adr/references"
cp skill-kit/new-adr/SKILL.md "$CONSUMER/.claude/skills/new-adr/SKILL.md"
# Author or preserve references/repo-policy.md in the consumer.
node scripts/check-skill-kit.mjs "$CONSUMER"
```

For automatic discovery in Codex and Qwen Code as well, mirror the complete skill directory (including the local policy) into `.agents/skills/new-adr/`. Run `node scripts/check-skill-kit.mjs "$CONSUMER" --shared` to verify both locations. The check is read-only and fails on drift or an absent/empty policy. Record the canonical revision (or file digest) in the consumer. Inspect policy semantics separately; a non-empty file is not proof of correctness. Update via a consumer PR, never at agent runtime.

[Evaluation cases](../skill-kit/new-adr/eval-cases.json) define positive and negative activation prompts and expected behavior. Run them in isolated sessions with the consumer loaded, record model/version, activation and artifact results, and compare against the prior skill. These fixtures are not executed by unit tests and do not establish a model evaluation score.

## Handoff from the loop's `needs-human`

A PR that autonomous-dev-loop escalates (`needs-human`) is the entry point of Level 1. For a merge conflict (`conflicts-fix`, loop ADR-0059) the comment names the files and the reason (`protected_path`, `model_rejected`, `guard_rejected`, …): merge the base by hand, then `/pr-review` and `/pr-fixer` resume the PR. Both read `mergeable` from `gh-get-pr.mjs`: `/pr-review` flags a `CONFLICTING` PR in its report, `/pr-fixer` stops with `NEEDS_REVIEW` until the conflict is resolved, because fixes written on a stale base do not apply once the base is merged.

## Current adopters

| Repo | Skills | Docs |
|---|---|---|
| `autonomous-dev-loop` | `edit-guardrails`, `test-protocol`, `changelog-gate`, `observability-contract`, `pr-review-workflow`, `new-adr`, `draft-ticket` | `CLAUDE.md` |
| `ollama-chat` | `homelab-deploy`, `new-adr`, `test-and-lint` | `CLAUDE.md` |
| `gitops-homelab` | `adr-new`, `gitops-model-bump`, `gpu-metrics-visibility` | `CLAUDE.md` |
| `sync-engine` | `new-adr`, `add-sync-module` | `docs/claude-code.md`, ADR-006 |
| `fullstack-pilot` | `validate-change`, `github-artifacts`, `new-adr` | `docs/claude-code.md`, ADR-006 |
| `agent-patterns` | `new-pattern` | `docs/claude-code.md` |
| `koydas` | `site-change` | `docs/claude-code.md` |
| `repo-orchestrator` | `new-adr` | `docs/claude-code.md`, ADR-0010 |
