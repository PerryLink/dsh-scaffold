# dsh-scaffold

Geteiltes Toolkit ohne Laufzeitabhängigkeiten für PerryLink-Plugins in DeepSeek Harness: erweiterbarer `ProviderRegistry<T>`-Seam, Fail-Closed-Freigabe- und Session-Event-Gates, mechanische Prüfskripte, gemeinsame reine Hilfsmodule (`sanitize`/`pricing`/`judge`) sowie ein Drei-Rollen-Plugin-Skelett.

> **Hinweis zur Toolchain-Konsolidierung**: Scaffolding- und Prüfeinstiegspunkte wurden in die einheitliche CLI **`dsh-dev`** (`dsh-plugin-dev`) überführt. Für neue Projekte empfiehlt sich `npx dsh-dev init`; dieses Repository bleibt als gemeinsame Bibliothek und abwärtskompatibler Einstiegspunkt veröffentlicht.

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
**Kompatibilität**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node.js `^24.22.3 || >=26.13.1` · Lizenz `Apache-2.0`
<!-- /automd:compat -->

## Überblick

`dsh-scaffold` (ehemals `@perrylink/dsh-plugin-kit`) bündelt wiederkehrende Plugin-Infrastruktur in einem ESM-+TypeScript-Paket ohne Laufzeitabhängigkeiten: `ProviderRegistry<T>`, Fail-Closed-Freigabe- und Session-Event-Gates, `sanitize`/`pricing`/`judge`-Helfer, Offline-CI-Prüfskripte und das Drei-Rollen-Template `template/`.

Community-Tool, nicht mit DeepSeek verbunden. `not-run`-Einträge in `dsh.standards` sind Platzhalter. Kanonisches Repository: `PerryLink/dsh-scaffold`.

## Schnellstart

1. Als Abhängigkeit hinzufügen oder bei Bedarf im DSH-Profil installieren:

```sh
pnpm add dsh-scaffold
dsh plugin --profile web add dsh-scaffold
```

2. Benötigte Subpfad-Module importieren:

```ts
import { ProviderRegistry } from 'dsh-scaffold/seam'
import { applyFailClosed, maybeAppendSessionEvent } from 'dsh-scaffold/gates'
```

3. Mitgelieferte mechanische Prüf-CLI ausführen:

```sh
node node_modules/dsh-scaffold/lib/verify/cli.js all .
```

## Kernfunktionen

- **Erweiterbarer Provider-Seam (`dsh-scaffold/seam`)**: generische `ProviderRegistry<T>` zum sauberen Wechsel zwischen Standard- und externen Adaptern.
- **Sicherheits-Gates (`dsh-scaffold/gates`)**: `applyFailClosed` und `maybeAppendSessionEvent` mit sicherem Fail-Closed-Verhalten bei fehlenden Freigabediensten.
- **Gemeinsame reine Helfer (`dsh-scaffold/shared`)**: wiederverwendbare Funktionen `sanitize`, `pricing` und `judge`.
- **Mechanischer Prüfer & Skelett (`dsh-scaffold/verify` & `template/`)**: Offline-CI-Prüf-CLI und Drei-Rollen-Startvorlage.

## Funktionsweise

![Vier-Subpfad- und Leer-Patch-Architektur von dsh-scaffold](docs/assets/dsh-scaffold-flow-v5-light.svg)

`dsh-scaffold` stellt vier unabhängige Subpfad-Exporte (`seam`, `gates`, `shared`, `verify`) ohne Laufzeitabhängigkeiten bereit; alle Peer-Abhängigkeiten sind als `optional: true` markiert. Die enthaltene `cordis.patch.yml` bleibt bewusst leer (0 Plugin-Zeilen), sodass `dsh plugin add` keine unerwarteten Host-Dienste registriert.

## Befehle, Tools und UI

| Einstieg | Typ | Beschreibung |
| --- | --- | --- |
| `dsh-scaffold/seam` | ESM-/TS-Subpfad | Exportiert `ProviderRegistry<T>` |
| `dsh-scaffold/gates` | ESM-/TS-Subpfad | Exportiert `applyFailClosed` und `maybeAppendSessionEvent` |
| `dsh-scaffold/shared` | ESM-/TS-Subpfad | Exportiert `sanitize`, `pricing` und `judge` |
| `node lib/verify/cli.js all .` | Prüf-CLI | Führt alle mechanischen CI-Prüfungen für ein Plugin-Repository aus |

## Konfiguration

`dsh-scaffold` liefert eine bewusst leere `cordis.patch.yml` (0 Zeilen) und benötigt keine Profil-Konfigurationsschlüssel. Details finden sich in [docs/configuration.md](docs/configuration.md).

## Sicherheitsgrenzen, Berechtigungen und bekannte Einschränkungen

- **Keine Laufzeitabhängigkeiten**: leeres `dependencies`-Objekt, keine Netzwerkaufrufe.
- **Fail-Closed-Standard**: `applyFailClosed` lehnt sensible Aktionen ab, wenn Freigabedienste fehlen oder Fehler werfen.
- **Reine Bibliothek**: stellt selbst keine Endnutzer-Chat-Tools oder UI bereit.

## Kompatibilität

| Anforderung | Unterstützter Bereich |
| --- | --- |
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0` |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| Modulformat | ESM + TypeScript-Deklarationen (`lib/*.d.ts`) |
| Optionale Peer-Abhängigkeiten | `@deepseek-ai/cordis`, `@deepseek-ai/dsh-session`, `@deepseek-ai/dsh-tools`, `@deepseek-ai/dsh-user-approval`, `@deepseek-ai/schemastery` |

## Erweiterungen und fortgeschrittene Nutzung

- **Gezielte Subpfad-Imports**: nur `dsh-scaffold/gates` oder `dsh-scaffold/seam` einbinden.
- **Eigene Vorlagen**: `template/` an interne Teamstandards anpassen.
- **Artefaktprüfungen**: vor Veröffentlichungen `pnpm run verify:self-contained` und `pnpm run verify:artifacts` ausführen.

## FAQ

**Warum enthält `cordis.patch.yml` 0 Plugin-Zeilen?**
Weil `dsh-scaffold` eine gemeinsame Bibliothek und kein Laufzeit-Plugin ist; der leere Patch verhindert ungewollte Dienstregistrierungen.

**Sollten neue Plugins `template/` kopieren oder `dsh-dev` nutzen?**
Nutze `npx dsh-dev init` zum Erzeugen neuer Plugins und binde `dsh-scaffold`-Subpfade als Abhängigkeit ein.

**Laufen Unit-Tests auch ohne installierte `@deepseek-ai/dsh-*` Peer-Abhängigkeiten?**
Ja. Alle Peer-Abhängigkeiten sind optional, sodass reine Hilfsfunktionen und Gates isoliert getestet werden können.

## Ökosystem und Interoperabilität

`dsh-scaffold` bildet das gemeinsame Seam- und Sicherheits-Gate-Fundament der PerryLink-Familie zusammen mit `dsh-plugin-dev`, `dsh-primer` und `dsh-codemod`. Den Gesamtkatalog enthält [docs/family.md](docs/family.md).

## Entwicklung und Lizenz

```sh
pnpm install
pnpm run check
```

Lizenziert unter [Apache-2.0](LICENSE).
