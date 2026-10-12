# Commit message conventions

See [agents/commit-message.md](../../../agents/commit-message.md) for shared rules (format, body, anti-patterns).

## Scopes for this package

Scopes are **rarely used** in this small, single-file package. Just describe the change directly:

```text
add jsdoc plugin
enable import-access plugin
bump typescript-eslint
fix compatibility with ESLint 10
```

Enabling a rule is `enable <full rule id> rule`, keeping the plugin prefix — e.g. `enable @typescript-eslint/prefer-readonly rule` (`23230952`), `enable @typescript-eslint/switch-exhaustiveness-check rule` (`bb731071`). The matching consumer-side fix-ups in other packages use `enforce <full rule id> rule` — see the shared conventions.
