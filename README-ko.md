# dsh-scaffold

PerryLink DeepSeek Harness 플러그인을 위한 제로 런타임 의존성 공유 툴킷: 플러그형 Provider seam, fail-closed 승인 게이트 및 적응형 세션 이벤트 게이트, 기계 검증 스크립트, 공유 순수 함수 모듈, 3역할 신규 플러그인 스켈레톤을 제공합니다.

> **툴체인 통합 안내**: 스캐폴딩 및 검증 진입점은 통합 개발 CLI **`dsh-dev`**(`dsh-plugin-dev`)로 통합되었습니다. 새 프로젝트는 `npx dsh-dev init` 사용을 권장하며, 이 저장소는 공유 기반 패키지와 하위 호환 진입점으로 계속 유지됩니다.

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
**호환성**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node.js `^24.22.3 || >=26.13.1` · 라이선스 `Apache-2.0`
<!-- /automd:compat -->

## 개요

`dsh-scaffold`(구 `@perrylink/dsh-plugin-kit`)는 DSH 플러그인 개발에서 반복 작성되는 기반 요소를 제로 런타임 의존성 ESM + TypeScript 패키지로 모았습니다: 플러그형 `ProviderRegistry<T>` seam, fail-closed 승인 게이트와 세션 이벤트 게이트, 공유 `sanitize` / `pricing` / `judge` 순수 함수, 오프라인 CI 기계 검증 스크립트, `template/` 3역할 스켈레톤.

커뮤니티 도구이며 DeepSeek 공식과 무관합니다. `dsh.standards`의 `not-run`은 미실행 자리표시자입니다. 공식 저장소: `PerryLink/dsh-scaffold`.

## 빠른 시작

1. 플러그인 저장소에 의존성으로 추가하거나 필요 시 DSH 프로필에 설치합니다:

```sh
pnpm add dsh-scaffold
dsh plugin --profile web add dsh-scaffold
```

2. 필요한 서브패스 모듈을 임포트합니다:

```ts
import { ProviderRegistry } from 'dsh-scaffold/seam'
import { applyFailClosed, maybeAppendSessionEvent } from 'dsh-scaffold/gates'
```

3. 내장 기계 검증 CLI를 실행합니다:

```sh
node node_modules/dsh-scaffold/lib/verify/cli.js all .
```

## 핵심 기능

- **플러그형 Provider Seam(`dsh-scaffold/seam`)**: 기본 구현과 외부 어댑터를 깔끔하게 교체하는 제네릭 `ProviderRegistry<T>`.
- **안전 게이트(`dsh-scaffold/gates`)**: 승인 서비스가 없거나 오류 시 기본 거부하는 `applyFailClosed`와 `maybeAppendSessionEvent`.
- **공유 순수 유틸리티(`dsh-scaffold/shared`)**: `sanitize`, `pricing`, `judge` 순수 함수를 저장소 간 공유.
- **기계 검증기 및 3역할 스켈레톤(`dsh-scaffold/verify` & `template/`)**: 오프라인 CI 검증 CLI 및 시작 템플릿.

## 동작 원리

![dsh-scaffold 4개 서브패스 및 빈 patch 아키텍처](docs/assets/dsh-scaffold-flow-v5-light.svg)

`dsh-scaffold`는 4개의 독립 서브패스(`seam`, `gates`, `shared`, `verify`)를 제로 런타임 의존성으로 노출하며 모든 peer 의존성을 `optional: true`로 표시합니다. 내장 `cordis.patch.yml`은 의도적으로 0개 플러그인 행으로 비워 두어 `dsh plugin add`로 설치해도 불필요한 호스트 서비스를 주입하지 않습니다.

## 명령, 도구 및 UI

| 진입점 | 유형 | 설명 |
| --- | --- | --- |
| `dsh-scaffold/seam` | ESM / TS 서브패스 | `ProviderRegistry<T>` 내보내기 |
| `dsh-scaffold/gates` | ESM / TS 서브패스 | `applyFailClosed` 및 `maybeAppendSessionEvent` 내보내기 |
| `dsh-scaffold/shared` | ESM / TS 서브패스 | `sanitize`, `pricing`, `judge` 순수 함수 내보내기 |
| `node lib/verify/cli.js all .` | 검증 CLI | 플러그인 저장소 전체 기계 검증 실행 |

## 설정

`dsh-scaffold`의 `cordis.patch.yml`은 의도적으로 비어 있으며(0행) 설정할 프로필 키가 없습니다. 서브패스와 템플릿 세부 정보는 [docs/configuration.md](docs/configuration.md)를 참고하세요.

## 보안 경계, 권한 및 알려진 제한 사항

- **제로 런타임 의존성**: `dependencies`가 비어 있어 전이 의존성과 네트워크 호출이 없습니다.
- **Fail-closed 기본 정책**: 승인 서비스 부재 또는 예외 시 `applyFailClosed`가 고위험 동작을 거부합니다.
- **라이브러리 전용**: 단독으로 최종 사용자 도구 또는 UI를 제공하지 않습니다.

## 호환성

| 항목 | 요구 사항 |
| --- | --- |
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0` |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| 모듈 형식 | ESM + TypeScript 타입 선언(`lib/*.d.ts`) |
| 선택 Peer 의존성 | `@deepseek-ai/cordis`, `@deepseek-ai/dsh-session`, `@deepseek-ai/dsh-tools`, `@deepseek-ai/dsh-user-approval`, `@deepseek-ai/schemastery` |

## 확장 및 고급 사용

- **서브패스 선택 임포트**: 필요한 `dsh-scaffold/gates` 또는 `dsh-scaffold/seam`만 가져와 번들을 간결하게 유지합니다.
- **맞춤 템플릿**: 내장 `template/`을 팀 내부 표준 3역할 템플릿으로 확장합니다.
- **산출물 검증**: 배포 전 `pnpm run verify:self-contained`와 `pnpm run verify:artifacts`를 실행합니다.

## FAQ

**왜 `cordis.patch.yml`에 플러그인 행이 0개인가요?**
호스트 런타임 플러그인이 아닌 공유 라이브러리이므로, 빈 patch를 유지해 `dsh plugin add` 시 의도치 않은 서비스 등록을 막습니다.

**새 플러그인은 `template/`을 직접 복사해야 하나요, `dsh-dev`를 써야 하나요?**
`npx dsh-dev init`으로 스캐폴딩하고 `dsh-scaffold` 서브패스를 의존성으로 가져오는 방식을 권장합니다.

**`@deepseek-ai/dsh-*` peer 의존성 없이도 단위 테스트를 실행할 수 있나요?**
예. 모든 peer 의존성이 `optional: true`로 선언되어 호스트 없이 독립 테스트가 가능합니다.

## 생태계 및 상호운용성

`dsh-scaffold`는 PerryLink 패밀리 플러그인의 공유 seam 및 안전 게이트 기반을 제공하며 `dsh-plugin-dev`, `dsh-primer`, `dsh-codemod`와 함께 동작합니다. 전체 목록은 [docs/family.md](docs/family.md)에 있습니다.

## 개발 및 라이선스

```sh
pnpm install
pnpm run check
```

[Apache-2.0](LICENSE) 라이선스로 배포됩니다.
