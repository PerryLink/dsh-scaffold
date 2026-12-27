# dsh-scaffold

Shared zero-runtime-dependency toolkit for PerryLink DeepSeek Harness plugins: a pluggable Provider registry seam, fail-closed approval and adaptive session-event gates, mechanical verify scripts, shared sanitize/pricing/judge modules, and a three-role new-plugin skeleton.

> **Toolchain consolidation notice**: Scaffolding and verification entry points are now consolidated into the unified developer CLI **`dsh-dev`** (`dsh-plugin-dev`). New projects are encouraged to run `npx dsh-dev init`; this repository remains published as the shared library and backward-compatible entry point (never unpublished).

[![License](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE) [![npm](https://img.shields.io/npm/v/dsh-scaffold?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-scaffold) [![CI](https://img.shields.io/github/actions/workflow/status/PerryLink/dsh-scaffold/ci.yml?branch=main&label=CI&style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-scaffold/actions/workflows/ci.yml) [![Node](https://img.shields.io/badge/node-%5E22.19%20%7C%7C%20%3E%3D24-339933?style=flat-square&labelColor=2B3245)](#compatibility) [![DSH Market](https://img.shields.io/badge/DSH_Market-listed-4B67B4?style=flat-square&labelColor=2B3245)](https://dsh.market/)

[简体中文](README.md) · [English](README.en.md) · [Configuration](docs/configuration.md) · [Plugin Family](docs/family.md)

<!-- automd:compat -->
**Compatibility**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node.js `>=24.9.0 <25 || >=26.13.1` · License `Apache-2.0` · Last verified `dsh-v0.4.0-rc.1` (2026-12-24)
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm total downloads: **2,954** (2026-11-01 to 2026-12-21, [official API](https://api.npmjs.org/downloads/point/2026-11-01:2026-12-21/dsh-scaffold); raw npm count incl. CI/mirrors/bots)
<!-- /automd:npm-downloads -->

## Overview

`dsh-scaffold` (formerly `@perrylink/dsh-plugin-kit`) consolidates the boilerplate every DSH plugin otherwise rewrites into one zero-runtime-dependency ESM + TypeScript package: a pluggable `ProviderRegistry<T>` seam, fail-closed approval and adaptive session-event gates, shared `sanitize` / `pricing` / `judge` helpers, mechanical CI verification scripts, and a `template/` three-role skeleton.

Community tool, not affiliated with DeepSeek. `not-run` entries in `dsh.standards` are placeholders rather than certification results. Canonical repository: [PerryLink/dsh-scaffold](https://github.com/PerryLink/dsh-scaffold).

## Quick Start

1. Add `dsh-scaffold` as a library dependency, or install via DSH if required by your profile setup:

```sh
pnpm add dsh-scaffold
dsh plugin --profile web add dsh-scaffold
```

2. Import the subpath modules you need:

```ts
import { ProviderRegistry } from 'dsh-scaffold/seam'
import { applyFailClosed, maybeAppendSessionEvent } from 'dsh-scaffold/gates'
```

3. Run the bundled mechanical verification CLI:

```sh
node node_modules/dsh-scaffold/lib/verify/cli.js all .
```

## Core Capabilities

- **Pluggable Provider seam (`dsh-scaffold/seam`)**: Generic `ProviderRegistry<T>` allowing plugins to swap default and external provider implementations cleanly.
- **Safety gates (`dsh-scaffold/gates`)**: `applyFailClosed` approval gate and `maybeAppendSessionEvent` adaptive session-event writer that fail closed when approval services are absent.
- **Shared pure utilities (`dsh-scaffold/shared`)**: Reusable `sanitize`, `pricing`, and `judge` pure functions shared across family repositories.
- **Mechanical verifier & skeleton (`dsh-scaffold/verify` & `template/`)**: Offline CI verification script plus a three-role starter template.

## How It Works

![dsh-scaffold four subpaths and empty patch architecture](docs/assets/dsh-scaffold-flow-v5-light.svg)

`dsh-scaffold` exposes four independent subpath exports (`seam`, `gates`, `shared`, `verify`) with zero runtime dependencies and all peer dependencies marked `optional: true`. Its bundled `cordis.patch.yml` is intentionally empty (zero plugin rows), so installing it into a profile never injects unexpected runtime services.

## Commands, Tools & UI

| Entry | Type | Description |
|---|---|---|
| `dsh-scaffold/seam` | ESM / TS Subpath | Exports `ProviderRegistry<T>` |
| `dsh-scaffold/gates` | ESM / TS Subpath | Exports `applyFailClosed` and `maybeAppendSessionEvent` |
| `dsh-scaffold/shared` | ESM / TS Subpath | Exports `sanitize`, `pricing`, and `judge` helpers |
| `node lib/verify/cli.js all .` | Verify CLI | Runs full mechanical CI checks on a plugin repository |

## Configuration

`dsh-scaffold` ships an intentionally empty `cordis.patch.yml` (zero plugin rows) and has no profile configuration keys. See [docs/configuration.md](docs/configuration.md) for subpath exports and template details.

## Security Boundaries, Permissions & Known Limitations

- **Zero runtime dependencies**: Ships with an empty `dependencies` map, avoiding transitive supply-chain footprint and making no network calls.
- **Fail-closed defaults**: `applyFailClosed` denies sensitive actions when approval services are missing or throw errors.
- **Library-only footprint**: Provides no end-user chat tools or UI surfaces on its own.

## Compatibility

| Requirement | Supported Range |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0` |
| Node.js | `>=24.9.0 <25 || >=26.13.1` |
| Module Format | ESM + TypeScript declarations (`lib/*.d.ts`) |
| Optional Peer Dependencies | `@deepseek-ai/cordis`, `@deepseek-ai/dsh-session`, `@deepseek-ai/dsh-tools`, `@deepseek-ai/dsh-user-approval`, `@deepseek-ai/schemastery` |

## Extensions & Advanced Usage

- **Subpath imports**: Import only `dsh-scaffold/gates` or `dsh-scaffold/seam` to keep plugin bundles focused.
- **Custom templates**: Adapt the bundled `template/` directory for internal multi-role plugin scaffolds.
- **Artifact checks**: Run `pnpm run verify:self-contained` and `pnpm run verify:artifacts` before publishing.

## FAQ

**Why does `cordis.patch.yml` contain zero plugin rows?**
Because `dsh-scaffold` is a shared library rather than a runtime plugin; keeping the patch empty ensures `dsh plugin add` never registers unintended host services.

**Should new plugins copy `template/` directly or use `dsh-dev`?**
Use `npx dsh-dev init` to scaffold new plugins, then import `dsh-scaffold` subpaths as dependencies.

**Can unit tests run without installing `@deepseek-ai/dsh-*` peer dependencies?**
Yes. Every peer dependency is marked `optional: true`, allowing pure utilities and gates to be tested standalone.

## Ecosystem & Interoperability

`dsh-scaffold` underpins shared seams and safety gates across PerryLink DSH plugins, working alongside [dsh-plugin-dev](https://github.com/PerryLink/dsh-plugin-dev), [dsh-primer](https://github.com/PerryLink/dsh-primer), and [dsh-codemod](https://github.com/PerryLink/dsh-codemod). Browse the full 99-plugin catalog in [docs/family.md](docs/family.md).

## Development & License

```sh
pnpm install
pnpm run build
pnpm run typecheck
pnpm test
pnpm run check:readmes
```

Licensed under [Apache-2.0](LICENSE). Report issues at [GitHub Issues](https://github.com/PerryLink/dsh-scaffold/issues).

<!-- automd:footer -->
Maintained by [PerryLink](https://github.com/PerryLink) · [dsh-scaffold](https://github.com/PerryLink/dsh-scaffold)
<!-- /automd:footer -->
