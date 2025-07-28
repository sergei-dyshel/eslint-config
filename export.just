_npx_check := if env("npm_command", "") == "" {
    error("Must run inside npx")
    } else { "a" }

# Lint all files
[no-cd]
lint *args:
    eslint --max-warnings=0 . {{args}}

lint-fix:
    just lint --fix
