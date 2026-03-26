# Setup Codex On A Mac

## Base Flow

1. Clone this repository to a stable local path.
2. If you started from an empty local directory before attaching a remote, run `git init` once. Otherwise skip that step.
3. Review `codex/config.toml` and optionally create `codex/config.local.toml` from `codex/config.local.example.toml`.
4. Run `npx tsx ./bootstrap/codex-link.ts`.
5. Optionally create `bootstrap/load-secrets.local.ts` from `bootstrap/load-secrets.example.ts` and load its output into your shell before launching Codex.
6. Run `npx tsx ./bootstrap/codex-doctor.ts`.
7. Launch Codex and verify it reads the linked config and linked skills.

## Notes

- The bootstrap command is non-destructive. If `~/.codex/config.toml` or `~/.codex/skills` already exists, it prints manual next actions instead of overwriting them.
- Machine-local Codex files such as `auth.json`, logs, sqlite files, caches, and sessions remain unmanaged.
- `codex/mcp/servers.toml` is the tracked MCP manifest, but automatic registration is intentionally deferred.
- Install dependencies first with `npm install` so `tsx` and `effect` are available locally.
- To load secrets with the Node helper, use `eval "$(npx tsx ./bootstrap/load-secrets.local.ts)"` after adapting the example for local use.

## Later Remote Setup

If this repository starts local-first, you can attach a remote later with standard Git commands:

```sh
git remote add origin <remote-url>
git branch -M main
git push -u origin main
```
