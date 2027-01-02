# dsh-scaffold

面向 PerryLink DeepSeek Harness 插件仓库的零运行时依赖共享工具包：可插拔 Provider seam、fail-closed 审批门与自适应会话事件门、机械校验脚本、共享纯函数模块，外加一份三角色新插件骨架。

> **工具链收敛提示**：本工具的脚手架与校验入口已并入统一开发 CLI **`dsh-dev`**（`dsh-plugin-dev`）。新项目推荐直接使用 `npx dsh-dev init`；本仓库保留为共享底层包与历史兼容入口（不执行 `npm unpublish`）。

[![License](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE) [![npm](https://img.shields.io/npm/v/dsh-scaffold?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-scaffold) [![CI](https://img.shields.io/github/actions/workflow/status/PerryLink/dsh-scaffold/ci.yml?branch=main&label=CI&style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-scaffold/actions/workflows/ci.yml) [![Node](https://img.shields.io/badge/node-%5E24.22.3%20%7C%7C%20%3E%3D26.13.1-339933?style=flat-square&labelColor=2B3245)](#兼容性) [![DSH Market](https://img.shields.io/badge/DSH_Market-listed-4B67B4?style=flat-square&labelColor=2B3245)](https://dsh.market/)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
**兼容性**：DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已对齐 `0.4.1-alpha.1`）· Node.js `^24.22.3 || >=26.13.1` · 许可证 `Apache-2.0` · 最近核验 `dsh-v0.4.1-alpha.1`（2026-12-29）
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm 累计下载量：**2,954**（2026-11-01 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-11-01:2026-12-21/dsh-scaffold)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->


### 装完后第一句试试

> 在插件仓库中运行 `node node_modules/dsh-scaffold/lib/verify/cli.js all .` 执行离线机械校验，或在源码中按子路径导入 `dsh-scaffold/seam` 与 `dsh-scaffold/gates`。

## 简介

`dsh-scaffold`（前身为 `@perrylink/dsh-plugin-kit`）把 DSH 插件开发中反复重写的底层基础设施收进一个零运行时依赖的 ESM + TypeScript 共享包：可插拔的 `ProviderRegistry<T>` seam、fail-closed 审批门与会话事件写入门、共享 `sanitize` / `pricing` / `judge` 纯函数模块、机械 CI 校验脚本以及 `template/` 三角色插件骨架。

社区工具，与 DeepSeek 官方无关。`dsh.standards` 字段中的 `not-run` 仅表示未执行校验的占位状态。唯一仓库：[PerryLink/dsh-scaffold](https://github.com/PerryLink/dsh-scaffold)。

## 快速上手

1. 作为依赖引入到你的插件仓库，或按需挂载到 DSH profile：

```sh
pnpm add dsh-scaffold
dsh plugin --profile web add dsh-scaffold
```

2. 按子路径导入所需模块：

```ts
import { ProviderRegistry } from 'dsh-scaffold/seam'
import { applyFailClosed, maybeAppendSessionEvent } from 'dsh-scaffold/gates'
```

3. 运行随包机械校验 CLI：

```sh
node node_modules/dsh-scaffold/lib/verify/cli.js all .
```


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **可插拔 Provider Seam（`dsh-scaffold/seam`）**：提供泛型 `ProviderRegistry<T>`，让插件在默认实现与外部适配器间平滑切换。
- **安全门控（`dsh-scaffold/gates`）**：内置 `applyFailClosed` 审批门与 `maybeAppendSessionEvent` 自适应会话事件门，缺审批服务时默认安全拒绝。
- **共享纯函数（`dsh-scaffold/shared`）**：统一维护 `sanitize`、`pricing` 与 `judge` 纯函数逻辑，减少跨仓重复实现。
- **机械校验与三角色骨架（`dsh-scaffold/verify` & `template/`）**：提供离线 CI 检查脚本与三角色插件初始模板。

## 工作原理

![dsh-scaffold 四子路径与留空 patch 架构](docs/assets/dsh-scaffold-flow-v5-light.svg)

`dsh-scaffold` 以四个独立导出子路径（`seam`、`gates`、`shared`、`verify`）提供零运行时依赖的库能力，peer 依赖全部标记为 `optional: true`。其自带的 `cordis.patch.yml` 刻意保持 0 个插件行，因此即使通过 `dsh plugin add` 安装也不会向宿主注入额外运行时服务。

## 命令、工具与界面

| 入口 | 类型 | 说明 |
|---|---|---|
| `dsh-scaffold/seam` | ESM / TS 子路径 | 导出 `ProviderRegistry<T>` 可插拔注册表 |
| `dsh-scaffold/gates` | ESM / TS 子路径 | 导出 `applyFailClosed` 与 `maybeAppendSessionEvent` |
| `dsh-scaffold/shared` | ESM / TS 子路径 | 导出 `sanitize`、`pricing`、`judge` 纯函数 |
| `node lib/verify/cli.js all .` | 校验 CLI | 对插件仓库执行全套机械校验 |

## 配置

`dsh-scaffold` 的 `cordis.patch.yml` 刻意留空（0 个插件行），没有需要配置的 profile 参数。完整的导出子路径与模板说明见 [docs/configuration.md](docs/configuration.md)。

## 安全边界、权限与已知限制

- **零运行时依赖**：`dependencies` 为空，不引入第三方传递依赖，也不发起网络请求。
- **Fail-closed 默认策略**：`applyFailClosed` 在审批门缺失或异常时默认拒绝高风险动作，避免静默放行。
- **非运行态业务插件**：本包本身不提供终端用户工具或 UI，仅作为插件作者的底层依赖库与脚手架参考。

## 兼容性

| 维度 | 要求 |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0`（已对齐 `0.4.1-alpha.1`） |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| 模块格式 | ESM + TypeScript 类型声明（`lib/*.d.ts`） |
| 可选 Peer 依赖 | `@deepseek-ai/cordis`、`@deepseek-ai/dsh-session`、`@deepseek-ai/dsh-tools`、`@deepseek-ai/dsh-user-approval`、`@deepseek-ai/schemastery` |

## 扩展与进阶

- **按子路径精准引入**：只导入 `dsh-scaffold/gates` 或 `dsh-scaffold/seam`，避免拉入无关模块。
- **自定义三角色骨架**：参考包内 `template/` 目录构建团队内部统一插件模板。
- **自包含与产物校验**：在仓库内运行 `pnpm run verify:self-contained` 与 `pnpm run verify:artifacts` 检查发包完整性。

## FAQ

**为什么 `cordis.patch.yml` 里有 0 个插件行？**
`dsh-scaffold` 是共享工具库而非宿主运行态插件，留空 `cordis.patch.yml` 可确保被 `dsh plugin add` 安装时不会向 profile 注入多余服务。

**新项目应该直接复制 `template/` 还是用 `dsh-dev`？**
推荐直接使用 `npx dsh-dev init` 生成项目骨架，再在代码中按需引入 `dsh-scaffold` 的子路径模块。

**不装 `@deepseek-ai/dsh-*` peer 依赖也能单独跑单元测试吗？**
可以。全部 peer 依赖均声明为 `optional: true`，纯函数与门控逻辑可脱离宿主独立测试。

## 生态与互操作

`dsh-scaffold` 为 PerryLink 家族插件提供共享 seam 与安全门控底座，与 [dsh-plugin-dev](https://github.com/PerryLink/dsh-plugin-dev)、[dsh-primer](https://github.com/PerryLink/dsh-primer) 及 [dsh-codemod](https://github.com/PerryLink/dsh-codemod) 协同工作。完整家族目录见 [docs/family.md](docs/family.md)。

## 开发与许可证

```sh
pnpm install
pnpm run build
pnpm run typecheck
pnpm test
pnpm run check:readmes
```

基于 [Apache-2.0](LICENSE) 许可证开源。问题反馈请提交至 [GitHub Issues](https://github.com/PerryLink/dsh-scaffold/issues)。

<!-- automd:footer -->
由 [PerryLink](https://github.com/PerryLink) 维护 · [dsh-scaffold](https://github.com/PerryLink/dsh-scaffold)
<!-- /automd:footer -->
