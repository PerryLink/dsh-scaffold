# dsh-scaffold

PerryLink DeepSeek Harness プラグイン向けのゼロランタイム依存共有ツールキット：プラガブルな Provider seam、fail-closed 承認ゲートと適応セッションイベントゲート、機械検証スクリプト、共有純粋関数モジュール、3 ロール新プラグインスケルトンを提供します。

> **ツールチェーン統合のお知らせ**：スキャフォールディングと検証エントリは統合 CLI **`dsh-dev`**（`dsh-plugin-dev`）へ集約されました。新規プロジェクトには `npx dsh-dev init` を推奨しますが、本リポジトリは共有基盤ライブラリおよび後方互換エントリとして維持されます。

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
**互換性**：DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node.js `^24.22.3 || >=26.13.1` · ライセンス `Apache-2.0`
<!-- /automd:compat -->

## 概要

`dsh-scaffold`（旧 `@perrylink/dsh-plugin-kit`）は、DSH プラグイン開発で繰り返し実装されがちな基盤要素をゼロランタイム依存の ESM + TypeScript パッケージに集約します：`ProviderRegistry<T>` seam、fail-closed 承認ゲートおよびセッションイベントゲート、`sanitize` / `pricing` / `judge` 純粋関数、オフライン機械 CI 検証スクリプト、`template/` 3 ロールスケルトン。

コミュニティツールであり DeepSeek 公式とは無関係です。`dsh.standards` の `not-run` は未実行プレースホルダです。正規リポジトリ：`PerryLink/dsh-scaffold`。

## クイックスタート

1. プラグインリポジトリへ依存追加するか、必要に応じて DSH プロファイルへ導入します：

```sh
pnpm add dsh-scaffold
dsh plugin --profile web add dsh-scaffold
```

2. 必要なサブパスモジュールをインポートします：

```ts
import { ProviderRegistry } from 'dsh-scaffold/seam'
import { applyFailClosed, maybeAppendSessionEvent } from 'dsh-scaffold/gates'
```

3. 同梱の機械検証 CLI を実行します：

```sh
node node_modules/dsh-scaffold/lib/verify/cli.js all .
```

## 主な機能

- **プラガブル Provider Seam（`dsh-scaffold/seam`）**：既定実装と外部アダプタを安全に切り替えられる汎用 `ProviderRegistry<T>`。
- **安全ゲート（`dsh-scaffold/gates`）**：承認サービス不在時に安全側へ拒否する `applyFailClosed` と `maybeAppendSessionEvent`。
- **共有純粋関数（`dsh-scaffold/shared`）**：`sanitize`、`pricing`、`judge` を横断共有し重複実装を削減。
- **機械検証＆3 ロールスケルトン（`dsh-scaffold/verify` & `template/`）**：オフライン CI チェック CLI と初期テンプレート。

## 動作原理

![dsh-scaffold の 4 サブパスと空 patch アーキテクチャ](docs/assets/dsh-scaffold-flow-v5-light.svg)

`dsh-scaffold` は 4 つの独立サブパス（`seam`、`gates`、`shared`、`verify`）をゼロランタイム依存で公開し、すべての peer 依存を `optional: true` とします。同梱の `cordis.patch.yml` は意図的に 0 行のままとなっており、`dsh plugin add` で導入しても余計なランタイムサービスを登録しません。

## コマンド・ツール・UI

| エントリ | 種別 | 説明 |
| --- | --- | --- |
| `dsh-scaffold/seam` | ESM / TS サブパス | `ProviderRegistry<T>` を公開 |
| `dsh-scaffold/gates` | ESM / TS サブパス | `applyFailClosed` と `maybeAppendSessionEvent` を公開 |
| `dsh-scaffold/shared` | ESM / TS サブパス | `sanitize`・`pricing`・`judge` 純粋関数を公開 |
| `node lib/verify/cli.js all .` | 検証 CLI | プラグインリポジトリに対して機械検証を一括実行 |

## 設定

`dsh-scaffold` の `cordis.patch.yml` は意図的に空（0 行）であり、設定が必要なプロファイルキーはありません。サブパスとテンプレートの詳細は [docs/configuration.md](docs/configuration.md) を参照してください。

## セキュリティ境界・権限・既知の制限

- **ゼロランタイム依存**：`dependencies` は空で、推移的依存やネットワーク通信を行いません。
- **Fail-closed 既定方針**：`applyFailClosed` は承認サービス欠如・例外時に高リスク操作を拒否します。
- **ライブラリ専用**：単独ではエンドユーザー向けチャットツールや UI を提供しません。

## 互換性

| 項目 | 要件 |
| --- | --- |
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0` |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| モジュール形式 | ESM + TypeScript 型定義（`lib/*.d.ts`） |
| 任意 Peer 依存 | `@deepseek-ai/cordis`、`@deepseek-ai/dsh-session`、`@deepseek-ai/dsh-tools`、`@deepseek-ai/dsh-user-approval`、`@deepseek-ai/schemastery` |

## 拡張と応用

- **サブパス単位の導入**：必要な `dsh-scaffold/gates` や `dsh-scaffold/seam` のみをインポート。
- **独自テンプレート化**：同梱の `template/` をチーム標準の 3 ロールテンプレートへ応用。
- **アーティファクト検証**：`pnpm run verify:self-contained` と `pnpm run verify:artifacts` で出荷前検証を実行。

## FAQ

**なぜ `cordis.patch.yml` のプラグイン行が 0 行なのですか？**
ランタイム業務プラグインではなく共有ライブラリであるため、空の patch により意図しないサービス注入を防いでいます。

**新規プラグインは `template/` を直接コピーすべきですか、それとも `dsh-dev` を使うべきですか？**
`npx dsh-dev init` で生成し、`dsh-scaffold` のサブパスを依存として取り込む方法を推奨します。

**`@deepseek-ai/dsh-*` の peer 依存なしでも単体テストを実行できますか？**
はい。すべての peer 依存は `optional: true` であり、ホストなしで独立テスト可能です。

## エコシステムと相互運用

`dsh-scaffold` は PerryLink ファミリー共通の seam と安全ゲート基盤を提供し、`dsh-plugin-dev`・`dsh-primer`・`dsh-codemod` と連携します。全プラグイン一覧は [docs/family.md](docs/family.md) を参照してください。

## 開発とライセンス

```sh
pnpm install
pnpm run check
```

[Apache-2.0](LICENSE) ライセンスで公開されています。
