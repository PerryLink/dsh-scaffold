# dsh-scaffold

Kit de herramientas compartido sin dependencias en tiempo de ejecución para plugins de DeepSeek Harness de PerryLink: un punto de extensión `ProviderRegistry` conectable, puertas de aprobación `fail-closed` y escritura adaptativa de eventos de sesión, scripts de verificación mecánica, módulos compartidos de `sanitize`/`pricing`/`judge` y un esqueleto de tres roles para nuevos plugins.

> **Aviso de consolidación de la cadena de herramientas**: Los puntos de entrada de scaffolding y verificación ahora se consolidan en la CLI unificada para desarrolladores **`dsh-dev`** (`dsh-plugin-dev`). Para nuevos proyectos se recomienda ejecutar `npx dsh-dev init`; este repositorio sigue publicado como biblioteca compartida y punto de entrada compatible con versiones anteriores (nunca se despublica).

[![License](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE) [![npm](https://img.shields.io/npm/v/dsh-scaffold?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-scaffold) [![CI](https://img.shields.io/github/actions/workflow/status/PerryLink/dsh-scaffold/ci.yml?branch=main&label=CI&style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-scaffold/actions/workflows/ci.yml) [![Node](https://img.shields.io/badge/node-%5E22.19%20%7C%7C%20%3E%3D24-339933?style=flat-square&labelColor=2B3245)](#compatibilidad) [![DSH Market](https://img.shields.io/badge/DSH_Market-listed-4B67B4?style=flat-square&labelColor=2B3245)](https://dsh.market/)

[简体中文](README.md) · [English](README.en.md) · [Español](README.es.md) · [Português](README.pt.md) · [हिन्दी](README.hi.md) · [Configuración](docs/configuration.md) · [Familia de plugins](docs/family.md)

<!-- automd:compat -->
**Compatibility**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node.js `>=24.9.0 <25 || >=26.13.1` · License `Apache-2.0` · Last verified `dsh-v0.4.0-rc.1` (2026-12-24)
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> Descargas acumuladas en npm: **2,954** (2026-11-01 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-11-01:2026-12-21/dsh-scaffold); conteo bruto de npm incl. CI/espejos/bots)
<!-- /automd:npm-downloads -->

## Resumen

`dsh-scaffold` (anteriormente `@perrylink/dsh-plugin-kit`) consolida el código repetitivo que todo plugin de DSH suele reescribir en un único paquete ESM + TypeScript sin dependencias en tiempo de ejecución: un punto de extensión `ProviderRegistry<T>`, puertas de aprobación `fail-closed` y escritura adaptativa de eventos de sesión, utilidades compartidas `sanitize` / `pricing` / `judge`, scripts de verificación mecánica en CI y un esqueleto de tres roles en `template/`.

Herramienta comunitaria, sin afiliación con DeepSeek. Las entradas `not-run` en `dsh.standards` son marcadores de posición, no resultados de certificación. Repositorio canónico: [PerryLink/dsh-scaffold](https://github.com/PerryLink/dsh-scaffold).

## Inicio rápido

1. Añade `dsh-scaffold` como dependencia de biblioteca, o instálalo mediante DSH si tu perfil lo requiere:

```sh
pnpm add dsh-scaffold
dsh plugin --profile web add dsh-scaffold
```

2. Importa los módulos de subruta que necesites:

```ts
import { ProviderRegistry } from 'dsh-scaffold/seam'
import { applyFailClosed, maybeAppendSessionEvent } from 'dsh-scaffold/gates'
```

3. Ejecuta la CLI de verificación mecánica incluida:

```sh
node node_modules/dsh-scaffold/lib/verify/cli.js all .
```

## Capacidades principales

- **Punto de extensión de proveedor conectable (`dsh-scaffold/seam`)**: `ProviderRegistry<T>` genérico que permite intercambiar implementaciones predeterminadas y externas limpiamente.
- **Puertas de seguridad (`dsh-scaffold/gates`)**: Puerta de aprobación `applyFailClosed` y escritor adaptativo `maybeAppendSessionEvent` que fallan en cerrado cuando los servicios de aprobación no están disponibles.
- **Utilidades puras compartidas (`dsh-scaffold/shared`)**: Funciones puras reutilizables `sanitize`, `pricing` y `judge` compartidas entre repositorios de la familia.
- **Verificador mecánico y esqueleto (`dsh-scaffold/verify` y `template/`)**: Script de verificación mecánica sin conexión para CI más plantilla inicial de tres roles.

## Cómo funciona

![dsh-scaffold four subpaths and empty patch architecture](docs/assets/dsh-scaffold-flow-v5-light.svg)

`dsh-scaffold` expone cuatro exportaciones de subruta independientes (`seam`, `gates`, `shared`, `verify`) sin dependencias en tiempo de ejecución y con todas las peer dependencies marcadas como `optional: true`. Su `cordis.patch.yml` incluido está intencionalmente vacío (cero filas de plugin), por lo que instalarlo en un perfil nunca inyecta servicios inesperados.

## Comandos, herramientas e interfaz

| Entrada | Tipo | Descripción |
|---|---|---|
| `dsh-scaffold/seam` | Subruta ESM / TS | Exporta `ProviderRegistry<T>` |
| `dsh-scaffold/gates` | Subruta ESM / TS | Exporta `applyFailClosed` y `maybeAppendSessionEvent` |
| `dsh-scaffold/shared` | Subruta ESM / TS | Exporta utilidades `sanitize`, `pricing` y `judge` |
| `node lib/verify/cli.js all .` | CLI de verificación | Ejecuta comprobaciones mecánicas completas de CI en un repositorio de plugin |

## Configuración

`dsh-scaffold` incluye un `cordis.patch.yml` intencionalmente vacío (cero filas de plugin) y no tiene claves de configuración de perfil. Consulta [docs/configuration.md](docs/configuration.md) para ver las exportaciones de subruta y detalles de la plantilla.

## Límites de seguridad, permisos y limitaciones conocidas

- **Cero dependencias en tiempo de ejecución**: Se distribuye con `dependencies` vacío, evitando superficie de cadena de suministro transitiva y sin realizar llamadas de red.
- **Valores predeterminados `fail-closed`**: `applyFailClosed` deniega acciones sensibles cuando los servicios de aprobación faltan o lanzan errores.
- **Solo biblioteca**: No proporciona por sí solo herramientas de chat ni interfaces de usuario finales.

## Compatibilidad

| Requisito | Rango compatible |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0` |
| Node.js | `>=24.9.0 <25 || >=26.13.1` |
| Formato de módulo | ESM + declaraciones TypeScript (`lib/*.d.ts`) |
| Peer Dependencies opcionales | `@deepseek-ai/cordis`, `@deepseek-ai/dsh-session`, `@deepseek-ai/dsh-tools`, `@deepseek-ai/dsh-user-approval`, `@deepseek-ai/schemastery` |

## Extensiones y uso avanzado

- **Importaciones por subruta**: Importa únicamente `dsh-scaffold/gates` o `dsh-scaffold/seam` para mantener los paquetes enfocados.
- **Plantillas personalizadas**: Adapta el directorio `template/` incluido para esqueletos internos de plugins multi-rol.
- **Comprobaciones de artefactos**: Ejecuta `pnpm run verify:self-contained` y `pnpm run verify:artifacts` antes de publicar.

## Preguntas frecuentes

**¿Por qué `cordis.patch.yml` contiene cero filas de plugin?**
Porque `dsh-scaffold` es una biblioteca compartida y no un plugin en tiempo de ejecución; mantener el parche vacío garantiza que `dsh plugin add` nunca registre servicios de host no deseados.

**¿Los nuevos plugins deben copiar `template/` directamente o usar `dsh-dev`?**
Usa `npx dsh-dev init` para crear nuevos plugins y luego importa las subrutas de `dsh-scaffold` como dependencias.

**¿Pueden ejecutarse las pruebas unitarias sin instalar las peer dependencies `@deepseek-ai/dsh-*`?**
Sí. Todas las peer dependencies están marcadas como `optional: true`, permitiendo probar las utilidades y puertas de forma independiente.

## Ecosistema e interoperabilidad

`dsh-scaffold` sustenta los puntos de extensión y puertas de seguridad compartidos en los plugins DSH de PerryLink, trabajando junto con [dsh-plugin-dev](https://github.com/PerryLink/dsh-plugin-dev), [dsh-primer](https://github.com/PerryLink/dsh-primer) y [dsh-codemod](https://github.com/PerryLink/dsh-codemod). Explora el catálogo completo de 99 plugins en [docs/family.md](docs/family.md).

## Desarrollo y licencia

```sh
pnpm install
pnpm run build
pnpm run typecheck
pnpm test
pnpm run check:readmes
```

Con licencia [Apache-2.0](LICENSE). Reporta problemas en [GitHub Issues](https://github.com/PerryLink/dsh-scaffold/issues).

<!-- automd:footer -->
Maintained by [PerryLink](https://github.com/PerryLink) · [dsh-scaffold](https://github.com/PerryLink/dsh-scaffold)
<!-- /automd:footer -->
