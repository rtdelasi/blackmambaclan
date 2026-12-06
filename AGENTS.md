# BLACK MAMBA CLAN — Agent Instructions

At the start of every task, before inspecting or editing code:

1. Read all rule files in `.agents/rules/` (`00-workflow.md`, `10-quality.md`, `20-data.md`, `30-design.md`).
2. Read `docs/PROGRESS.md` to confirm the current phase, completed work, known issues, and active constraints.
3. Consult `docs/ARCHITECTURE.md`, `docs/DECISIONS.md`, `docs/DESIGN_BRIEF.md`, and `docs/BLACK_MAMBA_CLAN_BUILD_GUIDE.md` as needed so changes stay consistent with the specification.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
