# Secrets And 1Password

This repository keeps secrets out of tracked files.

## Base Approach

- Store only symbolic placeholders like `${OPENAI_API_KEY}` in tracked config.
- Export real values in your shell before launching Codex.
- Keep the real secret loader untracked, for example `bootstrap/load-secrets.local.ts`.

## Optional 1Password CLI Integration

If you use 1Password CLI, your local loader can read secrets on demand:

```sh
export OPENAI_API_KEY="$(op read 'op://Private/OpenAI/api key')"
export EXAMPLE_API_KEY="$(op read 'op://Private/Example/api key')"
```

## Recommended Local Workflow

1. Copy `bootstrap/load-secrets.example.ts` to `bootstrap/load-secrets.local.ts`.
2. Replace placeholder values with local secret lookups or `op read` calls.
3. Run `eval "$(npx tsx ./bootstrap/load-secrets.local.ts)"` in the shell you use to launch Codex.

1Password support is optional. The repo remains usable without it.
