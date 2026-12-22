# Configuration / 配置说明

`dsh-scaffold` 是面向插件作者的零运行时依赖共享工具库。包内 `cordis.patch.yml` 刻意留空（0 个插件行），**没有需要填写的 profile 运行时配置项**。

## 1. 导出子路径

| 子路径 | 入口文件 | 说明 |
|---|---|---|
| `dsh-scaffold` | `./lib/index.js` | 聚合导出全部四个模块 |
| `dsh-scaffold/seam` | `./lib/seam/provider.js` | `ProviderRegistry<T>` 可插拔 Provider 注册表 |
| `dsh-scaffold/gates` | `./lib/gates/index.js` | `applyFailClosed` 审批门与 `maybeAppendSessionEvent` 自适应会话事件门 |
| `dsh-scaffold/shared` | `./lib/shared/index.js` | `sanitize`、`pricing`、`judge` 共享纯函数模块 |
| `dsh-scaffold/verify` | `./lib/verify/index.js` | 机械 CI 校验脚本（支持 `node lib/verify/cli.js all .`） |

## 2. 模板骨架

仓库随包分发 `template/` 目录，提供符合三角色分层的新插件骨架；新项目脚手架入口现已收敛至 `npx dsh-dev init`。
