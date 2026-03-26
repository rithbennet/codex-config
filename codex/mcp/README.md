# MCP Manifest Guide

`servers.toml` is the tracked inventory of MCP servers for this repo.

## Conventions

- Use lowercase kebab-case for `name`.
- Use exactly one transport shape per entry.
- For `transport = "stdio"`, provide `command` and optional `args`.
- For `transport = "http"`, provide `url`.
- Put secrets behind environment-variable placeholders such as `${EXAMPLE_API_KEY}`.
- Keep descriptions short and operational.

## Example Entry

```toml
[[servers]]
name = "example"
transport = "stdio"
command = "npx"
args = ["-y", "@example/mcp-server"]
description = "Example MCP server"
enabled_by_default = true

[servers.env]
EXAMPLE_API_KEY = "${EXAMPLE_API_KEY}"
```

## Scope

This manifest is the source of truth. Live Codex MCP registration is a later step and remains explicit in documentation for now.
