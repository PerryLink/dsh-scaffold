# dsh-scaffold

Kit de herramientas compartido sin dependencias de ejecución para plugins PerryLink de DeepSeek Harness: seam de registro `ProviderRegistry<T>`, puertas fail-closed de aprobación y eventos de sesión, scripts de verificación mecánica, módulos puros `sanitize`/`pricing`/`judge` y un esqueleto de tres roles para nuevos plugins.

> **Aviso de consolidación de herramientas**: Los puntos de entrada de generación y verificación se consolidan en la CLI unificada **`dsh-dev`** (`dsh-plugin-dev`). Para nuevos proyectos usa `npx dsh-dev init`; este repositorio sigue publicado como biblioteca compartida y punto de entrada compatible.

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
**Compatibilidad**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node.js `^24.22.3 || >=26.13.1` · Licencia `Apache-2.0`
<!-- /automd:compat -->

## Descripción general

`dsh-scaffold` (antes `@perrylink/dsh-plugin-kit`) reúne en un único paquete ESM + TypeScript sin dependencias de ejecución el código base común de los plugins DSH: `ProviderRegistry<T>`, puertas fail-closed de aprobación y sesión, utilidades `sanitize`/`pricing`/`judge`, verificación CI sin conexión y plantilla `template/` de tres roles.

Herramienta comunitaria sin afiliación con DeepSeek. Los valores `not-run` en `dsh.standards` son marcadores de posición. Repositorio canónico: `PerryLink/dsh-scaffold`.

## Inicio rápido

1. Agrega `dsh-scaffold` como dependencia o instálalo en tu perfil DSH si es necesario:

```sh
pnpm add dsh-scaffold
dsh plugin --profile web add dsh-scaffold
```

2. Importa los submódulos necesarios:

```ts
import { ProviderRegistry } from 'dsh-scaffold/seam'
import { applyFailClosed, maybeAppendSessionEvent } from 'dsh-scaffold/gates'
```

3. Ejecuta la CLI de verificación mecánica incluida:

```sh
node node_modules/dsh-scaffold/lib/verify/cli.js all .
```

## Capacidades principales

- **Provider Seam conectable (`dsh-scaffold/seam`)**: `ProviderRegistry<T>` genérico para alternar entre implementaciones por defecto y adaptadores externos.
- **Puertas de seguridad (`dsh-scaffold/gates`)**: `applyFailClosed` y `maybeAppendSessionEvent`, que deniegan por defecto si faltan servicios de aprobación.
- **Utilidades puras compartidas (`dsh-scaffold/shared`)**: funciones `sanitize`, `pricing` y `judge` reutilizadas en toda la familia.
- **Verificador mecánico y esqueleto (`dsh-scaffold/verify` & `template/`)**: verificación CI sin conexión y plantilla inicial de tres roles.

## Cómo funciona

![Arquitectura de cuatro subrutas y patch vacío de dsh-scaffold](docs/assets/dsh-scaffold-flow-v5-light.svg)

`dsh-scaffold` expone cuatro subrutas independientes (`seam`, `gates`, `shared`, `verify`) sin dependencias en ejecución y con todas las peer dependencies como `optional: true`. Su `cordis.patch.yml` está intencionadamente vacío (0 filas) para no inyectar servicios inesperados en el host.

## Comandos, herramientas e interfaz

| Entrada | Tipo | Descripción |
| --- | --- | --- |
| `dsh-scaffold/seam` | Subruta ESM / TS | Exporta `ProviderRegistry<T>` |
| `dsh-scaffold/gates` | Subruta ESM / TS | Exporta `applyFailClosed` y `maybeAppendSessionEvent` |
| `dsh-scaffold/shared` | Subruta ESM / TS | Exporta utilidades puras `sanitize`, `pricing` y `judge` |
| `node lib/verify/cli.js all .` | CLI de verificación | Ejecuta todas las comprobaciones mecánicas en un repositorio de plugin |

## Configuración

`dsh-scaffold` incluye un `cordis.patch.yml` vacío (0 filas de plugin) y no requiere claves de configuración de perfil. Consulta [docs/configuration.md](docs/configuration.md) para más detalles.

## Límites de seguridad, permisos y limitaciones conocidas

- **Cero dependencias de ejecución**: mapa `dependencies` vacío y sin llamadas de red.
- **Política fail-closed**: `applyFailClosed` rechaza acciones sensibles si falta el servicio de aprobación o lanza error.
- **Solo biblioteca**: no ofrece herramientas de chat ni interfaz para usuarios finales por sí solo.

## Compatibilidad

| Requisito | Rango compatible |
| --- | --- |
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0` |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| Formato de módulo | ESM + declaraciones TypeScript (`lib/*.d.ts`) |
| Peer Dependencies opcionales | `@deepseek-ai/cordis`, `@deepseek-ai/dsh-session`, `@deepseek-ai/dsh-tools`, `@deepseek-ai/dsh-user-approval`, `@deepseek-ai/schemastery` |

## Extensiones y uso avanzado

- **Importaciones por subruta**: importa solo `dsh-scaffold/gates` o `dsh-scaffold/seam`.
- **Plantillas personalizadas**: adapta `template/` para estándares internos del equipo.
- **Comprobación de artefactos**: ejecuta `pnpm run verify:self-contained` y `pnpm run verify:artifacts` antes de publicar.

## FAQ

**¿Por qué `cordis.patch.yml` tiene 0 filas de plugin?**
Porque `dsh-scaffold` es una biblioteca compartida y no un plugin de ejecución; mantenerlo vacío evita registrar servicios no deseados.

**¿Los nuevos plugins deben copiar `template/` o usar `dsh-dev`?**
Usa `npx dsh-dev init` para crear el proyecto e importa las subrutas de `dsh-scaffold` como dependencia.

**¿Se pueden ejecutar pruebas unitarias sin instalar las peer dependencies `@deepseek-ai/dsh-*`?**
Sí. Todas las peer dependencies son opcionales, permitiendo probar funciones puras y puertas de forma independiente.

## Ecosistema e interoperabilidad

`dsh-scaffold` proporciona la base compartida de seams y puertas para la familia PerryLink junto con `dsh-plugin-dev`, `dsh-primer` y `dsh-codemod`. Consulta el catálogo completo en [docs/family.md](docs/family.md).

## Desarrollo y licencia

```sh
pnpm install
pnpm run check
```

Licencia [Apache-2.0](LICENSE).
