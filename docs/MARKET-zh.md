# DSH 插件共享底座 (`dsh-scaffold`)

**一句说明**：零运行时依赖的 DeepSeek Harness 插件底层共享包——提供可插拔 `ProviderRegistry<T>` seam、fail-closed 审批门与会话事件门、共享 `sanitize`/`pricing`/`judge` 纯函数、机械校验 CLI 与三角色插件骨架。

> 工具链收敛提示：新项目脚手架与统一开发入口已并入 `dsh-dev`（`dsh-plugin-dev`）；本包持续作为共享底层依赖与历史兼容入口提供。

![dsh-scaffold 四子路径与留空 patch 架构](assets/dsh-scaffold-flow-v5-light.svg)

## 核心子路径

| 子路径 / 入口 | 类型 | 用途 |
| --- | --- | --- |
| `dsh-scaffold/seam` | ESM / TS 子路径 | 导出 `ProviderRegistry<T>` 可插拔注册表 |
| `dsh-scaffold/gates` | ESM / TS 子路径 | 导出 `applyFailClosed` 审批门与 `maybeAppendSessionEvent` 会话事件门 |
| `dsh-scaffold/shared` | ESM / TS 子路径 | 导出 `sanitize`、`pricing`、`judge` 共享纯函数 |
| `node lib/verify/cli.js all .` | 校验 CLI | 对插件仓库执行离线机械校验 |

## 快速上手

```sh
pnpm add dsh-scaffold
dsh plugin --profile web add dsh-scaffold
node node_modules/dsh-scaffold/lib/verify/cli.js all .
```

## 安全边界与配置

- **零运行时依赖**：`dependencies` 为空，所有 `@deepseek-ai/*` peer 依赖均为可选，纯库能力不发起网络请求。
- **刻意留空的 `cordis.patch.yml`**：包含 0 个插件行，无需配置 profile 参数，安装后不会向宿主注入多余服务。
- **Fail-closed 默认保护**：审批服务缺失或异常时自动拒绝高风险动作，防止静默放行。
