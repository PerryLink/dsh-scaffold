# dsh-scaffold

Boîte à outils partagée sans dépendance d'exécution pour les plugins PerryLink de DeepSeek Harness : seam `ProviderRegistry<T>`, portes fail-closed d'approbation et d'événements de session, scripts de vérification mécanique, utilitaires purs `sanitize`/`pricing`/`judge` et squelette trois rôles pour nouveaux plugins.

> **Avis de consolidation** : les points d'entrée d'échafaudage et de vérification sont regroupés dans la CLI unifiée **`dsh-dev`** (`dsh-plugin-dev`). Pour les nouveaux projets, privilégiez `npx dsh-dev init` ; ce dépôt reste publié en tant que bibliothèque partagée et point d'entrée rétrocompatible.

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
**Compatibilité** : DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node.js `^24.22.3 || >=26.13.1` · Licence `Apache-2.0`
<!-- /automd:compat -->

## Présentation

`dsh-scaffold` (anciennement `@perrylink/dsh-plugin-kit`) rassemble le socle commun des plugins DSH dans un paquet ESM + TypeScript sans dépendance d'exécution : `ProviderRegistry<T>`, portes fail-closed d'approbation et de session, helpers purs `sanitize`/`pricing`/`judge`, vérificateur CI hors ligne et gabarit `template/` à trois rôles.

Outil communautaire non affilié à DeepSeek. Les valeurs `not-run` dans `dsh.standards` sont des espaces réservés. Dépôt canonique : `PerryLink/dsh-scaffold`.

## Démarrage rapide

1. Ajoutez `dsh-scaffold` en dépendance ou installez-le dans votre profil DSH si requis :

```sh
pnpm add dsh-scaffold
dsh plugin --profile web add dsh-scaffold
```

2. Importez les sous-chemins nécessaires :

```ts
import { ProviderRegistry } from 'dsh-scaffold/seam'
import { applyFailClosed, maybeAppendSessionEvent } from 'dsh-scaffold/gates'
```

3. Exécutez la CLI de vérification mécanique intégrée :

```sh
node node_modules/dsh-scaffold/lib/verify/cli.js all .
```

## Capacités clés

- **Provider Seam enfichable (`dsh-scaffold/seam`)** : `ProviderRegistry<T>` générique pour basculer proprement entre implémentation par défaut et adaptateurs externes.
- **Portes de sécurité (`dsh-scaffold/gates`)** : `applyFailClosed` et `maybeAppendSessionEvent` qui refusent par défaut si le service d'approbation est absent.
- **Utilitaires purs partagés (`dsh-scaffold/shared`)** : fonctions `sanitize`, `pricing` et `judge` partagées entre dépôts de la famille.
- **Vérificateur mécanique et squelette (`dsh-scaffold/verify` & `template/`)** : vérification CI hors ligne et modèle de départ trois rôles.

## Fonctionnement

![Architecture à quatre sous-chemins et patch vide de dsh-scaffold](docs/assets/dsh-scaffold-flow-v5-light.svg)

`dsh-scaffold` expose quatre sous-chemins indépendants (`seam`, `gates`, `shared`, `verify`) sans dépendance d'exécution et avec toutes les peer dependencies optionnelles. Son fichier `cordis.patch.yml` est volontairement vide (0 ligne) afin de ne jamais injecter de service hôte inattendu.

## Commandes, outils et interface

| Entrée | Type | Description |
| --- | --- | --- |
| `dsh-scaffold/seam` | Sous-chemin ESM / TS | Exporte `ProviderRegistry<T>` |
| `dsh-scaffold/gates` | Sous-chemin ESM / TS | Exporte `applyFailClosed` et `maybeAppendSessionEvent` |
| `dsh-scaffold/shared` | Sous-chemin ESM / TS | Exporte les helpers purs `sanitize`, `pricing` et `judge` |
| `node lib/verify/cli.js all .` | CLI de vérification | Exécute les contrôles mécaniques CI sur un dépôt de plugin |

## Configuration

`dsh-scaffold` livre un `cordis.patch.yml` volontairement vide (0 ligne) et n'exige aucune clé de configuration de profil. Voir [docs/configuration.md](docs/configuration.md).

## Limites de sécurité, permissions et restrictions connues

- **Zéro dépendance d'exécution** : `dependencies` vide et aucun appel réseau.
- **Politique fail-closed** : `applyFailClosed` bloque les actions sensibles si le service d'approbation est absent ou lève une erreur.
- **Bibliothèque uniquement** : n'expose aucun outil de chat ni interface utilisateur finale par elle-même.

## Compatibilité

| Critère | Plage prise en charge |
| --- | --- |
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0` |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| Format de module | ESM + déclarations TypeScript (`lib/*.d.ts`) |
| Peer Dependencies optionnelles | `@deepseek-ai/cordis`, `@deepseek-ai/dsh-session`, `@deepseek-ai/dsh-tools`, `@deepseek-ai/dsh-user-approval`, `@deepseek-ai/schemastery` |

## Extensions et usage avancé

- **Imports ciblés** : importez uniquement `dsh-scaffold/gates` ou `dsh-scaffold/seam`.
- **Modèles sur mesure** : adaptez `template/` aux conventions internes de votre équipe.
- **Contrôle des artefacts** : exécutez `pnpm run verify:self-contained` et `pnpm run verify:artifacts` avant publication.

## FAQ

**Pourquoi `cordis.patch.yml` contient-il 0 ligne de plugin ?**
Parce que `dsh-scaffold` est une bibliothèque partagée et non un plugin d'exécution ; un patch vide évite d'enregistrer des services non voulus.

**Les nouveaux plugins doivent-ils copier `template/` ou utiliser `dsh-dev` ?**
Utilisez `npx dsh-dev init` pour initialiser le projet puis importez les sous-chemins `dsh-scaffold` comme dépendances.

**Peut-on exécuter les tests unitaires sans installer les peer dependencies `@deepseek-ai/dsh-*` ?**
Oui. Toutes les peer dependencies sont marquées `optional: true`, permettant des tests autonomes.

## Écosystème et interopérabilité

`dsh-scaffold` fournit le socle de seams et de portes de sécurité de la famille PerryLink aux côtés de `dsh-plugin-dev`, `dsh-primer` et `dsh-codemod`. Catalogue complet dans [docs/family.md](docs/family.md).

## Développement et licence

```sh
pnpm install
pnpm run check
```

Publié sous licence [Apache-2.0](LICENSE).
