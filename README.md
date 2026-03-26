# Codex-First Universal Dev Config Hub

This repository is the canonical, portable source of truth for Codex-related configuration across multiple Macs.

The first iteration is intentionally narrow:

- keep shared Codex config in one place
- track MCP server definitions as a readable manifest
- provide a stable home for custom Codex skills
- install repo-managed config into `~/.codex` with safe symlinks
- keep secrets out of git through environment-variable placeholders

## Repository Layout

```text
config/
  README.md
  .gitignore
  package.json
  tsconfig.json
  bootstrap/
    codex-link.ts
    codex-doctor.ts
    load-secrets.example.ts
  codex/
    config.toml
    config.local.example.toml
    mcp/
      servers.toml
      README.md
  skills/
    README.md
    starter-skill/
      SKILL.md
  docs/
    setup-codex.md
    secrets-1password.md
```

## Bootstrap Flow

1. Clone this repository onto a Mac.
2. Run `npm install`.
3. Review `codex/config.toml` and optionally create local-only overrides from `codex/config.local.example.toml`.
4. Run `npx tsx ./bootstrap/codex-link.ts` to symlink repo-managed files into `~/.codex`.
5. Optionally create an untracked secret loader based on `bootstrap/load-secrets.example.ts`.
6. Run `npx tsx ./bootstrap/codex-doctor.ts` to validate the install.

## Ownership Model

- `codex/config.toml` is the shared canonical Codex config.
- `codex/config.local.toml` is reserved for machine-specific overrides and is intentionally ignored.
- `codex/mcp/servers.toml` is the tracked source of truth for MCP definitions.
- `skills/` contains repo-owned skills that are linked into `~/.codex/skills`.
- Machine-local Codex state such as auth, logs, caches, sqlite files, and sessions remains unmanaged.

## Secrets

Tracked files use symbolic environment-variable placeholders, not secret values. Optional 1Password-backed loading is documented in [docs/secrets-1password.md](/Users/rith/dev/personal/config/docs/secrets-1password.md). The bootstrap utilities are implemented in TypeScript with `effect`.

## Future Expansion

This repo starts Codex-first. It can later grow into a broader workstation config system, but that is explicitly out of scope for this first pass.
