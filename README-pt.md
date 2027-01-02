# dsh-scaffold

Kit compartilhado sem dependências de execução para plugins PerryLink do DeepSeek Harness: seam `ProviderRegistry<T>`, gates fail-closed de aprovação e eventos de sessão, scripts de verificação mecânica, módulos puros `sanitize`/`pricing`/`judge` e um esqueleto de três papéis para novos plugins.

> **Aviso de consolidação de ferramentas**: A criação de projetos e verificação foram consolidadas na CLI unificada **`dsh-dev`** (`dsh-plugin-dev`). Novos projetos devem usar `npx dsh-dev init`; este repositório permanece publicado como biblioteca compartilhada e ponto de entrada compatível.

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
**Compatibilidade**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node.js `^24.22.3 || >=26.13.1` · Licença `Apache-2.0`
<!-- /automd:compat -->

## Visão geral

`dsh-scaffold` (anteriormente `@perrylink/dsh-plugin-kit`) reúne em um pacote ESM + TypeScript sem dependências de execução toda a base compartilhada dos plugins DSH: `ProviderRegistry<T>`, gates fail-closed de aprovação e sessão, utilitários `sanitize`/`pricing`/`judge`, verificação CI offline e template `template/` de três papéis.

Ferramenta comunitária sem afiliação com a DeepSeek. Entradas `not-run` em `dsh.standards` são marcadores de posição. Repositório canônico: `PerryLink/dsh-scaffold`.

## Início rápido

1. Adicione `dsh-scaffold` como dependência ou instale no seu perfil DSH se necessário:

```sh
pnpm add dsh-scaffold
dsh plugin --profile web add dsh-scaffold
```

2. Importe os submódulos necessários:

```ts
import { ProviderRegistry } from 'dsh-scaffold/seam'
import { applyFailClosed, maybeAppendSessionEvent } from 'dsh-scaffold/gates'
```

3. Execute a CLI de verificação mecânica incluída:

```sh
node node_modules/dsh-scaffold/lib/verify/cli.js all .
```

## Recursos principais

- **Provider Seam conectável (`dsh-scaffold/seam`)**: `ProviderRegistry<T>` genérico para alternar entre implementações padrão e adaptadores externos.
- **Gates de segurança (`dsh-scaffold/gates`)**: `applyFailClosed` e `maybeAppendSessionEvent`, que recusam por padrão quando serviços de aprovação estão ausentes.
- **Utilitários puros compartilhados (`dsh-scaffold/shared`)**: funções `sanitize`, `pricing` e `judge` reutilizadas entre repositórios da família.
- **Verificador mecânico e esqueleto (`dsh-scaffold/verify` & `template/`)**: verificação CI offline e template inicial de três papéis.

## Como funciona

![Arquitetura de quatro subcaminhos e patch vazio do dsh-scaffold](docs/assets/dsh-scaffold-flow-v5-light.svg)

`dsh-scaffold` expõe quatro subcaminhos independentes (`seam`, `gates`, `shared`, `verify`) com zero dependências em execução e todas as peer dependencies como `optional: true`. Seu `cordis.patch.yml` é intencionalmente vazio (0 linhas), evitando injetar serviços indesejados no host.

## Comandos, ferramentas e interface

| Entrada | Tipo | Descrição |
| --- | --- | --- |
| `dsh-scaffold/seam` | Subcaminho ESM / TS | Exporta `ProviderRegistry<T>` |
| `dsh-scaffold/gates` | Subcaminho ESM / TS | Exporta `applyFailClosed` e `maybeAppendSessionEvent` |
| `dsh-scaffold/shared` | Subcaminho ESM / TS | Exporta utilitários puros `sanitize`, `pricing` e `judge` |
| `node lib/verify/cli.js all .` | CLI de verificação | Executa todas as verificações mecânicas em um repositório de plugin |

## Configuração

`dsh-scaffold` fornece um `cordis.patch.yml` vazio (0 linhas) e não possui chaves de configuração de perfil. Veja [docs/configuration.md](docs/configuration.md) para detalhes.

## Limites de segurança, permissões e limitações conhecidas

- **Zero dependências de execução**: `dependencies` vazio e nenhuma chamada de rede.
- **Padrão fail-closed**: `applyFailClosed` bloqueia ações sensíveis quando o serviço de aprovação falha ou não existe.
- **Apenas biblioteca**: não fornece ferramentas de chat nem UI para usuários finais por conta própria.

## Compatibilidade

| Requisito | Faixa suportada |
| --- | --- |
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0` |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| Formato de módulo | ESM + declarações TypeScript (`lib/*.d.ts`) |
| Peer Dependencies opcionais | `@deepseek-ai/cordis`, `@deepseek-ai/dsh-session`, `@deepseek-ai/dsh-tools`, `@deepseek-ai/dsh-user-approval`, `@deepseek-ai/schemastery` |

## Extensões e uso avançado

- **Importações por subcaminho**: importe apenas `dsh-scaffold/gates` ou `dsh-scaffold/seam`.
- **Templates customizados**: adapte `template/` para modelos internos da equipe.
- **Verificação de artefatos**: execute `pnpm run verify:self-contained` e `pnpm run verify:artifacts` antes de publicar.

## FAQ

**Por que `cordis.patch.yml` tem 0 linhas de plugin?**
Porque `dsh-scaffold` é uma biblioteca compartilhada e não um plugin de execução; mantê-lo vazio evita registrar serviços inesperados.

**Novos plugins devem copiar `template/` ou usar `dsh-dev`?**
Use `npx dsh-dev init` para gerar o projeto e importe os subcaminhos de `dsh-scaffold` como dependência.

**Testes unitários funcionam sem instalar as peer dependencies `@deepseek-ai/dsh-*`?**
Sim. Todas as peer dependencies são opcionais, permitindo testar funções puras e gates isoladamente.

## Ecossistema e interoperabilidade

`dsh-scaffold` sustenta seams e gates de segurança da família PerryLink junto com `dsh-plugin-dev`, `dsh-primer` e `dsh-codemod`. Veja o catálogo completo em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

```sh
pnpm install
pnpm run check
```

Licenciado sob [Apache-2.0](LICENSE).
