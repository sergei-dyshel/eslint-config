# Agent instructions for eslint-config

This is the entry point (prompt) for AI agents when modifying the shared ESLint configuration.

For monorepo-wide instructions, see the root [AGENTS.md](../../AGENTS.md). Also read dependency instructions:

- [packages/prettier-config/AGENTS.md](../prettier-config/AGENTS.md)

## Package overview

`@sergei-dyshel/eslint-config` — shared ESLint flat config used by all packages in the monorepo. Consumed by importing from this package in each package's `eslint.config.mjs`.

Key plugins: `typescript-eslint`, `eslint-plugin-import`, `eslint-plugin-import-access`, `eslint-plugin-jsdoc`, `eslint-config-prettier`, `eslint-plugin-only-warn`.

## Mise tasks

This package defines the `lint` and `lint-fix` tasks in `mise.tasks.toml`, inherited by all downstream packages.

## Changing the config

Any change here affects linting across the entire monorepo. After modifying `index.js`, run the `lint-all` task from the monorepo root and verify no unexpected lint errors appear.
