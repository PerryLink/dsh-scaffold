# dsh-scaffold

Kit de ferramentas compartilhado sem dependências de runtime para plugins DeepSeek Harness da PerryLink: uma seam plugável `ProviderRegistry`, gates de aprovação `fail-closed` e escrita adaptativa de eventos de sessão, scripts de verificação mecânica, módulos compartilhados `sanitize`/`pricing`/`judge` e um esqueleto de três papéis para novos plugins.

> **Aviso de consolidação do toolchain**: Os pontos de entrada de scaffolding e verificação agora estão consolidados na CLI unificada para desenvolvedores **`dsh-dev`** (`dsh-plugin-dev`). Novos projetos devem usar `npx dsh-dev init`; este repositório permanece publicado como biblioteca compartilhada e ponto de entrada retrocompatível (nunca despublicado).

[![License](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE) [![npm](https://img.shields.io/npm/v/dsh-scaffold?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-scaffold) [![CI](https://img.shields.io/github/actions/workflow/status/PerryLink/dsh-scaffold/ci.yml?branch=main&label=CI&style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-scaffold/actions/workflows/ci.yml) [![Node](https://img.shields.io/badge/node-%5E22.19%20%7C%7C%20%3E%3D24-339933?style=flat-square&labelColor=2B3245)](#compatibilidade) [![DSH Market](https://img.shields.io/badge/DSH_Market-listed-4B67B4?style=flat-square&labelColor=2B3245)](https://dsh.market/)

[简体中文](README.md) · [English](README.en.md) · [Español](README.es.md) · [Português](README.pt.md) · [हिन्दी](README.hi.md) · [Configuração](docs/configuration.md) · [Família de plugins](docs/family.md)

<!-- automd:compat -->
**Compatibility**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node.js `>=24.9.0 <25 || >=26.13.1` · License `Apache-2.0` · Last verified `dsh-v0.4.0-rc.1` (2026-12-24)
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> Downloads acumulados no npm: **2,954** (2026-11-01 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-11-01:2026-12-21/dsh-scaffold); contagem bruta do npm incl. CI/espelhos/bots)
<!-- /automd:npm-downloads -->

## Visão geral

`dsh-scaffold` (anteriormente `@perrylink/dsh-plugin-kit`) consolida o código repetitivo que cada plugin DSH costuma reescrever em um único pacote ESM + TypeScript sem dependências de runtime: uma seam `ProviderRegistry<T>` plugável, gates de aprovação `fail-closed` e escrita adaptativa de eventos de sessão, auxiliares compartilhados `sanitize` / `pricing` / `judge`, scripts de verificação mecânica de CI e um esqueleto de três papéis em `template/`.

Ferramenta comunitária, sem afiliação com a DeepSeek. Entradas `not-run` em `dsh.standards` são marcadores de posição, não resultados de certificação. Repositório canônico: [PerryLink/dsh-scaffold](https://github.com/PerryLink/dsh-scaffold).

## Início rápido

1. Adicione `dsh-scaffold` como dependência de biblioteca ou instale via DSH se exigido pela configuração do seu perfil:

```sh
pnpm add dsh-scaffold
dsh plugin --profile web add dsh-scaffold
```

2. Importe os módulos de subcaminho necessários:

```ts
import { ProviderRegistry } from 'dsh-scaffold/seam'
import { applyFailClosed, maybeAppendSessionEvent } from 'dsh-scaffold/gates'
```

3. Execute a CLI de verificação mecânica incluída:

```sh
node node_modules/dsh-scaffold/lib/verify/cli.js all .
```

## Recursos principais

- **Seam plugável de provedor (`dsh-scaffold/seam`)**: `ProviderRegistry<T>` genérico que permite alternar implementações padrão e externas de forma limpa.
- **Gates de segurança (`dsh-scaffold/gates`)**: Gate de aprovação `applyFailClosed` e escritor adaptativo `maybeAppendSessionEvent` que falham em fechado quando serviços de aprovação estão ausentes.
- **Utilitários puros compartilhados (`dsh-scaffold/shared`)**: Funções puras reutilizáveis `sanitize`, `pricing` e `judge` compartilhadas entre repositórios da família.
- **Verificador mecânico e esqueleto (`dsh-scaffold/verify` e `template/`)**: Script de verificação mecânica offline para CI mais template inicial de três papéis.

## Como funciona

![dsh-scaffold four subpaths and empty patch architecture](docs/assets/dsh-scaffold-flow-v5-light.svg)

`dsh-scaffold` expõe quatro exportações de subcaminho independentes (`seam`, `gates`, `shared`, `verify`) com zero dependências de runtime e todas as peer dependencies marcadas como `optional: true`. Seu `cordis.patch.yml` incluído é intencionalmente vazio (zero linhas de plugin), garantindo que a instalação nunca injete serviços inesperados.

## Comandos, ferramentas e interface

| Entrada | Tipo | Descrição |
|---|---|---|
| `dsh-scaffold/seam` | Subcaminho ESM / TS | Exporta `ProviderRegistry<T>` |
| `dsh-scaffold/gates` | Subcaminho ESM / TS | Exporta `applyFailClosed` e `maybeAppendSessionEvent` |
| `dsh-scaffold/shared` | Subcaminho ESM / TS | Exporta auxiliares `sanitize`, `pricing` e `judge` |
| `node lib/verify/cli.js all .` | CLI de verificação | Executa verificações mecânicas completas de CI em um repositório de plugin |

## Configuração

`dsh-scaffold` inclui um `cordis.patch.yml` intencionalmente vazio (zero linhas de plugin) e não possui chaves de configuração de perfil. Consulte [docs/configuration.md](docs/configuration.md) para exportações de subcaminho e detalhes do template.

## Limites de segurança, permissões e limitações conhecidas

- **Zero dependências de runtime**: Distribuído com mapa `dependencies` vazio, evitando superfície transitiva de cadeia de suprimentos e sem chamadas de rede.
- **Padrões `fail-closed`**: `applyFailClosed` nega ações sensíveis quando serviços de aprovação faltam ou lançam erros.
- **Apenas biblioteca**: Não fornece ferramentas de chat nem interfaces de usuário por conta própria.

## Compatibilidade

| Requisito | Intervalo suportado |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0` |
| Node.js | `>=24.9.0 <25 || >=26.13.1` |
| Formato de módulo | ESM + declarações TypeScript (`lib/*.d.ts`) |
| Peer Dependencies opcionais | `@deepseek-ai/cordis`, `@deepseek-ai/dsh-session`, `@deepseek-ai/dsh-tools`, `@deepseek-ai/dsh-user-approval`, `@deepseek-ai/schemastery` |

## Extensões e uso avançado

- **Importações por subcaminho**: Importe apenas `dsh-scaffold/gates` ou `dsh-scaffold/seam` para manter pacotes enxutos.
- **Templates personalizados**: Adapte o diretório `template/` incluído para esqueletos internos multi-papel.
- **Verificações de artefatos**: Execute `pnpm run verify:self-contained` e `pnpm run verify:artifacts` antes de publicar.

## Perguntas frequentes

**Por que `cordis.patch.yml` contém zero linhas de plugin?**
Porque `dsh-scaffold` é uma biblioteca compartilhada, não um plugin de runtime; manter o patch vazio garante que `dsh plugin add` nunca registre serviços de host indesejados.

**Novos plugins devem copiar `template/` diretamente ou usar `dsh-dev`?**
Use `npx dsh-dev init` para criar novos plugins e depois importe os subcaminhos de `dsh-scaffold` como dependências.

**Os testes unitários podem rodar sem instalar peer dependencies `@deepseek-ai/dsh-*`?**
Sim. Todas as peer dependencies são marcadas como `optional: true`, permitindo testar utilitários e gates de forma isolada.

## Ecossistema e interoperabilidade

`dsh-scaffold` sustenta seams compartilhadas e gates de segurança em plugins DSH da PerryLink, trabalhando junto com [dsh-plugin-dev](https://github.com/PerryLink/dsh-plugin-dev), [dsh-primer](https://github.com/PerryLink/dsh-primer) e [dsh-codemod](https://github.com/PerryLink/dsh-codemod). Explore o catálogo completo de 99 plugins em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

```sh
pnpm install
pnpm run build
pnpm run typecheck
pnpm test
pnpm run check:readmes
```

Licenciado sob [Apache-2.0](LICENSE). Reporte problemas em [GitHub Issues](https://github.com/PerryLink/dsh-scaffold/issues).

<!-- automd:footer -->
Maintained by [PerryLink](https://github.com/PerryLink) · [dsh-scaffold](https://github.com/PerryLink/dsh-scaffold)
<!-- /automd:footer -->
