# Model and harness portability

The model reasons; the harness supplies instructions, files, tools and permissions. Keep the core independent of the harness.

| Component | Portable core | Harness adapter / limits |
|---|---|---|
| Documentation rule | Root AGENTS.md; plain Markdown, no provider calls | Claude import; other harnesses load AGENTS.md as context |
| Agent Skills | SKILL.md (name, description, Markdown, relative references) | Claude .claude/skills; Codex and Qwen .agents/skills; other hosts configure skill discovery or read the file explicitly |
| Agent roles and output contracts | Markdown instructions | Agent execution, slash commands and orchestration are host capabilities |
| GitHub I/O | Scripts and MCP tool schemas | Shell or MCP host with permissions; not every client supports every MCP primitive |
| Context Shunt / token audit | Not provider-neutral | Optional Claude-specific features; not required for the documentation policy or ADR skill |

The ADR pilot carries identical copies of the skill and its local repository policy in both discovery locations. Validate with `node scripts/check-skill-kit.mjs <repo> --shared`; update both copies in the same reviewed PR. A portable-only consumer can validate its `.agents/skills/` copy with `--portable-only`, without any Claude files. Existing repo-specific skills are not automatically migrated by this pilot.

For a raw API, local Ollama model, or standalone ChatGPT chat: the caller must inject AGENTS.md and applicable skill contents, provide the relevant repository context and tools, and enforce permissions. A model without tools can advise but cannot perform repository changes. Model compliance, activation accuracy, tool reliability, latency and token usage require behavior evaluations for the selected model and harness; static validation is not a benchmark or proof of equivalent behavior.

References: [Agent Skills specification](https://agentskills.io/specification), [Codex instructions](https://developers.openai.com/cookbook/examples/gpt-5/codex_prompting_guide), [Claude Code](https://code.claude.com/docs/en/how-claude-code-works), [Qwen project instructions](https://qwenlm.github.io/qwen-code-docs/en/users/features/memory/), [Qwen skills](https://qwenlm.github.io/qwen-code-docs/en/users/features/skills/), [MCP server](mcp-server.md).
