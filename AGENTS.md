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

**Turn a rule off for test files in the block of `index.js` whose `files` matches them, not with a disable directive in each test file.** One entry there covers the test files of every package, including those added later. A directive has to be repeated in every file the rule reports, and fails `lint` with `Unused eslint-disable directive` once its file stops violating the rule. Give the entry a comment saying why test files are exempt, e.g. that a `suite` callback holds every test of its suite.

## Enabling a new rule

1. **Get the full scope in one run** with `mise run -c lint-all`. Without `-c` the first failing package aborts the rest, so the violation count looks far smaller than it is and fixing turns into several blind rounds — see [agents/tasks.md](../../agents/tasks.md#root-level-aggregation-tasks).
2. **Confirm the rule is live before trusting a low count.** A rule that silently fails to load reports zero violations, which is indistinguishable from a clean codebase. Add a temporary file containing a deliberate violation, check that it is reported, then delete it. Where the rule has a case it deliberately permits, cover that in the probe too, so its absence from the results means something.
3. **Read the rule's options before fixing anything** — the default is not always the useful configuration. `switch-exhaustiveness-check` reports 16 violations by default but 3 with `considerDefaultExhaustiveForUnions: true`, because a `default` clause does not count as exhaustive unless that option is set.
4. **If the rule is autofixable, stage every change made so far, run `lint-fix-all` and then read the whole diff.** With the manual changes staged, the fixes are the unstaged diff, so `git diff` in each package shows them alone and a wrong one can be reverted without touching the rest. That task runs `format-write` afterwards, so a fix that pushes a line past the print width comes back reflowed — expect a diff with more added lines than removed ones. Read the diff also for fixes that pass `lint` but take a shape the surrounding code does not use, and rewrite them as the code writes the same construct. A fix can also pass `lint` and `compile` and still change behavior: a default parameter in place of `?? default` no longer replaces an explicit `null`, `toSorted` in place of `sort` no longer sorts a value a caller reads back, `Object.hasOwn` in place of `in` no longer finds an inherited property. Judge each such fix by its callers, not by the diff alone. One exported helper's `in` was kept because it is called on class instances with getters.
5. **Apply a rule's suggestions through the ESLint API when it has no fix.** Many unicorn rules offer only suggestions, which `lint --fix` skips, so every site stays after `lint-fix-all`. With the manual changes staged as in step 4, run from each package directory an inline module (`node --input-type=module -e '…'`) that calls `new ESLint({ cwd: process.cwd() }).lintFiles(files)` and applies `message.suggestions[0].fix` to each file, from the last range to the first. Read the result as in step 4: a suggestion is a guess at the author's intent, e.g. `no-array-sort` offers `toSorted` for both a copy and an in-place sort.

When satisfying `switch-exhaustiveness-check`, prefer adding the **named missing case** over a `default:` clause. A `default:` opts that switch out of the check permanently, while a named case keeps it honest when the union gains a member later. Use `default:` only where the remaining members are genuinely open-ended or too numerous to list (a large enum, tree-sitter node kinds).

**Satisfy `jsdoc/require-jsdoc` on a method that implements an abstract member by adding `override` to it, not a JSDoc, when the base declaration already has one.** The rule exempts `override` methods, since the base declaration's JSDoc documents every implementation (see `JSDoc for new code` in the root [AGENTS.md](../../AGENTS.md)). `noImplicitOverride` requires the keyword only where the base member is concrete, so an implementation of an abstract member has it only when written by hand, and TypeScript accepts it there.
