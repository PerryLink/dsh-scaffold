# DSH Plugin Scaffold (`dsh-scaffold`)

**One-liner**: Zero-runtime-dependency shared toolkit for DeepSeek Harness plugins — pluggable `ProviderRegistry<T>` seam, fail-closed approval and session-event gates, shared `sanitize`/`pricing`/`judge` utilities, mechanical verify CLI, and a three-role starter skeleton.

> Toolchain notice: New-project scaffolding is consolidated into `dsh-dev` (`dsh-plugin-dev`); this package remains published as the shared library and backward-compatible entry point.

![dsh-scaffold four subpaths and empty patch architecture](assets/dsh-scaffold-flow-v5-light.svg)

## Subpath Exports

| Entry | Kind | Purpose |
| --- | --- | --- |
| `dsh-scaffold/seam` | ESM / TS Subpath | Pluggable `ProviderRegistry<T>` registry |
| `dsh-scaffold/gates` | ESM / TS Subpath | `applyFailClosed` approval gate and `maybeAppendSessionEvent` adaptive writer |
| `dsh-scaffold/shared` | ESM / TS Subpath | Shared `sanitize`, `pricing`, and `judge` pure helpers |
| `node lib/verify/cli.js all .` | Verify CLI | Offline mechanical CI checks for a plugin repository |

## Quick Start

```sh
pnpm add dsh-scaffold
dsh plugin --profile web add dsh-scaffold
node node_modules/dsh-scaffold/lib/verify/cli.js all .
```

## Security & Configuration

- **Zero runtime dependencies**: Empty `dependencies` map, all `@deepseek-ai/*` peer dependencies optional, no network calls.
- **Intentionally empty `cordis.patch.yml`**: Zero plugin rows and zero profile configuration keys — installing never injects unexpected host services.
- **Fail-closed defaults**: `applyFailClosed` denies sensitive actions whenever approval services are missing or throw.
