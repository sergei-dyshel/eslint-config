# Agent instructions for eslint-config

This is the entry point (prompt) for AI agents when modifying the shared ESLint configuration.

For monorepo-wide instructions, see the root [AGENTS.md](../../AGENTS.md). Also read dependency instructions:

- [packages/prettier-config/AGENTS.md](../prettier-config/AGENTS.md)

## Package overview

`@sergei-dyshel/eslint-config` — shared ESLint flat config used by all packages in the monorepo. Consumed by importing from this package in each package's `eslint.config.mjs`.

Several ESLint plugins are wired in (`typescript-eslint`, for example) — `index.js` is the authoritative list.

## Mise tasks

This package defines the `lint`, `lint-fix` and `lint-rule` tasks in `mise.tasks.toml`, inherited by all downstream packages.

## Changing the config

Any change here affects linting across the entire monorepo. After modifying `index.js`, run `lint-all` from the monorepo root and verify no unexpected lint errors appear.

## Enabling a new rule

1. **Get the full scope in one run** with `mise run -c lint-all`. Without `-c` the first failing package aborts the rest, so the violation count looks far smaller than it is and fixing turns into several blind rounds — see [agents/tasks.md](../../agents/tasks.md#root-level-aggregation-tasks).
2. **Confirm the rule is live before trusting a low count.** A rule that silently fails to load reports zero violations, which is indistinguishable from a clean codebase. Add a temporary file containing a deliberate violation, check that it is reported, then delete it. Where the rule has a case it deliberately permits, cover that in the probe too, so its absence from the results means something.
3. **Read the rule's options before fixing anything** — the default is not always the useful configuration. `switch-exhaustiveness-check` reports 16 violations by default but 3 with `considerDefaultExhaustiveForUnions: true`, because a `default` clause does not count as exhaustive unless that option is set.
4. **If the rule is autofixable, stage every change made so far, run `lint-fix-all` and then read the whole diff.** With the manual changes staged, the fixes are the unstaged diff, so `git diff` in each package shows them alone and a wrong one can be reverted without touching the rest. That task runs `format-write` afterwards, so a fix that pushes a line past the print width comes back reflowed — expect a diff with more added lines than removed ones. Read the diff also for fixes that pass `lint` but take a shape the surrounding code does not use, and rewrite them as the code writes the same construct.

When satisfying `switch-exhaustiveness-check`, prefer adding the **named missing case** over a `default:` clause. A `default:` opts that switch out of the check permanently, while a named case keeps it honest when the union gains a member later. Use `default:` only where the remaining members are genuinely open-ended or too numerous to list (a large enum, tree-sitter node kinds).
