# dsh-scaffold

面向 PerryLink DeepSeek Harness 外掛倉庫的零執行期依賴共享工具包：可插拔 Provider seam、fail-closed 審批門與自適應工作階段事件門、機械校驗腳本、共享純函式模組，外加一份三角色新外掛骨架。

> **工具鏈收斂提示**：本工具的腳手架與校驗入口已併入統一開發 CLI **`dsh-dev`**（`dsh-plugin-dev`）。新專案推薦直接使用 `npx dsh-dev init`；本倉庫保留為共享底層包與歷史相容入口（不執行 `npm unpublish`）。

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
**相容性**：DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已對齊 `0.4.1-alpha.1`）· Node.js `^24.22.3 || >=26.13.1` · 授權 `Apache-2.0`
<!-- /automd:compat -->

## 簡介

`dsh-scaffold`（前身為 `@perrylink/dsh-plugin-kit`）將 DSH 外掛開發中反覆重寫的底層基礎設施收進一個零執行期依賴的 ESM + TypeScript 共享包：可插拔的 `ProviderRegistry<T>` seam、fail-closed 審批門與工作階段事件寫入門、共享 `sanitize` / `pricing` / `judge` 純函式模組、機械 CI 校驗腳本以及 `template/` 三角色外掛骨架。

社群工具，與 DeepSeek 官方無關。`dsh.standards` 欄位中的 `not-run` 僅表示未執行校驗的佔位狀態。唯一倉庫：`PerryLink/dsh-scaffold`。

## 快速上手

1. 作為依賴引入到你的外掛倉庫，或按需掛載到 DSH profile：

```sh
pnpm add dsh-scaffold
dsh plugin --profile web add dsh-scaffold
```

2. 按子路徑匯入所需模組：

```ts
import { ProviderRegistry } from 'dsh-scaffold/seam'
import { applyFailClosed, maybeAppendSessionEvent } from 'dsh-scaffold/gates'
```

3. 執行隨包機械校驗 CLI：

```sh
node node_modules/dsh-scaffold/lib/verify/cli.js all .
```

## 核心能力

- **可插拔 Provider Seam（`dsh-scaffold/seam`）**：提供泛型 `ProviderRegistry<T>`，讓外掛在預設實作與外部適配器間平滑切換。
- **安全門控（`dsh-scaffold/gates`）**：內建 `applyFailClosed` 審批門與 `maybeAppendSessionEvent` 自適應工作階段事件門，缺審批服務時預設安全拒絕。
- **共享純函式（`dsh-scaffold/shared`）**：統一維護 `sanitize`、`pricing` 與 `judge` 純函式邏輯，減少跨倉重複實作。
- **機械校驗與三角色骨架（`dsh-scaffold/verify` & `template/`）**：提供離線 CI 檢查腳本與三角色外掛初始範本。

## 工作原理

![dsh-scaffold 四子路徑與留空 patch 架構](docs/assets/dsh-scaffold-flow-v5-light.svg)

`dsh-scaffold` 以四個獨立匯出子路徑（`seam`、`gates`、`shared`、`verify`）提供零執行期依賴的函式庫能力，peer 依賴全部標記為 `optional: true`。其自帶的 `cordis.patch.yml` 刻意保持 0 個外掛行，因此即使透過 `dsh plugin add` 安裝也不會向宿主注入額外執行期服務。

## 命令、工具與介面

| 入口 | 類型 | 說明 |
| --- | --- | --- |
| `dsh-scaffold/seam` | ESM / TS 子路徑 | 匯出 `ProviderRegistry<T>` 可插拔註冊表 |
| `dsh-scaffold/gates` | ESM / TS 子路徑 | 匯出 `applyFailClosed` 與 `maybeAppendSessionEvent` |
| `dsh-scaffold/shared` | ESM / TS 子路徑 | 匯出 `sanitize`、`pricing`、`judge` 純函式 |
| `node lib/verify/cli.js all .` | 校驗 CLI | 對外掛倉庫執行全套機械校驗 |

## 配置

`dsh-scaffold` 的 `cordis.patch.yml` 刻意留空（0 個外掛行），沒有需要配置的 profile 參數。完整的匯出子路徑與範本說明見 [docs/configuration.md](docs/configuration.md)。

## 安全邊界、權限與已知限制

- **零執行期依賴**：`dependencies` 為空，不引入第三方傳遞依賴，也不發起網路請求。
- **Fail-closed 預設策略**：`applyFailClosed` 在審批門缺失或異常時預設拒絕高風險動作，避免靜默放行。
- **非執行態業務外掛**：本包本身不提供終端使用者工具或 UI，僅作為外掛作者的底層依賴庫與腳手架參考。

## 相容性

| 維度 | 要求 |
| --- | --- |
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0`（已對齊 `0.4.1-alpha.1`） |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| 模組格式 | ESM + TypeScript 型別宣告（`lib/*.d.ts`） |
| 可選 Peer 依賴 | `@deepseek-ai/cordis`、`@deepseek-ai/dsh-session`、`@deepseek-ai/dsh-tools`、`@deepseek-ai/dsh-user-approval`、`@deepseek-ai/schemastery` |

## 擴充與進階

- **按子路徑精準引入**：只匯入 `dsh-scaffold/gates` 或 `dsh-scaffold/seam`，避免拉入無關模組。
- **自訂三角色骨架**：參考包內 `template/` 目錄建構團隊內部統一外掛範本。
- **自包含與產物校驗**：在倉庫內執行 `pnpm run verify:self-contained` 與 `pnpm run verify:artifacts` 檢查發包完整性。

## FAQ

**為什麼 `cordis.patch.yml` 裡有 0 個外掛行？**
`dsh-scaffold` 是共享工具庫而非宿主執行態外掛，留空 `cordis.patch.yml` 可確保被 `dsh plugin add` 安裝時不會向 profile 注入多餘服務。

**新專案應該直接複製 `template/` 還是用 `dsh-dev`？**
推薦直接使用 `npx dsh-dev init` 產生專案骨架，再在程式碼中按需引入 `dsh-scaffold` 的子路徑模組。

**不裝 `@deepseek-ai/dsh-*` peer 依賴也能單獨跑單元測試嗎？**
可以。全部 peer 依賴均宣告為 `optional: true`，純函式與門控邏輯可脫離宿主獨立測試。

## 生態與互操作

`dsh-scaffold` 為 PerryLink 家族外掛提供共享 seam 與安全門控底座，與 `dsh-plugin-dev`、`dsh-primer` 及 `dsh-codemod` 協同工作。完整家族目錄見 [docs/family.md](docs/family.md)。

## 開發與授權條款

```sh
pnpm install
pnpm run check
```

基於 [Apache-2.0](LICENSE) 授權條款開源。
