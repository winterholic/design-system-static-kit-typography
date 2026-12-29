# Static Kit Typography

서체 시스템과 역할별 견본을 비교하는 앱

Typography는 서체 시스템을 같은 제목과 본문으로 나란히 놓고 비교하는 카탈로그입니다. 한 시스템의 역할별 크기와 위계, 버튼·입력·표에 적용한 결과를 Core가 실제로 컴파일한 출력으로 보여 줍니다.

**사이트:** <https://design-system-static-kit-typography.vercel.app>

![Static Kit Typography 화면](docs/screenshots/typography-1440.png)

## 안에 있는 것

- 서체 시스템 41개와 타입 프리셋 4개(Core 2.1.0 기준). 계열별 필터, 최대 4개 동시 비교, 구조가 다른 타입 방향 9개의 같은 문장 비교(`?view=directions`).
- 한 시스템의 역할 27개와 한글, 영문, 숫자, 코드가 섞인 본문 견본.
- 라우트: `/materials/typography`와 그 아래의 상세, 견본, 비교 화면.

이 앱은 [Core](https://github.com/winterholic/design-system-static-kit-core)의 공개 진입점(`@winterholic/design-system-static-kit/service`, `/edit`)만 사용합니다. 컴파일, 검증, 조립 로직을 앱 안에 다시 구현하지 않습니다.

## 관련 저장소

| 저장소 | 역할 | 사이트 |
|---|---|---|
| [core](https://github.com/winterholic/design-system-static-kit-core) | 컴파일러, 검증기, 카탈로그. 모든 앱이 쓰는 공용 엔진 | 없음 |
| [hub](https://github.com/winterholic/design-system-static-kit-hub) | 정문. 앱 소개, 시작 경로, AI로 쓰는 법 | [열기](https://design-system-static-kit-hub.vercel.app) |
| [color](https://github.com/winterholic/design-system-static-kit-color) | 색상 팔레트 탐색과 색 토큰 | [열기](https://design-system-static-kit-color.vercel.app) |
| **typography** (이 저장소) | 서체 시스템과 역할별 견본 | [열기](https://design-system-static-kit-typography.vercel.app) |
| [foundations](https://github.com/winterholic/design-system-static-kit-foundations) | 간격, 모서리, 깊이, 움직임, 아이콘 같은 기초 재료 | [열기](https://design-system-static-kit-foundation.vercel.app) |
| [components](https://github.com/winterholic/design-system-static-kit-components) | 컴포넌트 카탈로그와 시각 패밀리 | [열기](https://design-system-static-kit-components.vercel.app) |
| [data-viz](https://github.com/winterholic/design-system-static-kit-data-viz) | 차트 프리셋과 차트 데이터 작업대 | [열기](https://design-system-static-kit-data-viz.vercel.app) |
| [layout](https://github.com/winterholic/design-system-static-kit-layout) | 레이아웃 재료와 페이지 조립 | [열기](https://design-system-static-kit-layout.vercel.app) |
| [studio](https://github.com/winterholic/design-system-static-kit-studio) | 재료를 조립하고 Blueprint를 검증·내보내는 작업대 | [열기](https://design-system-static-kit-studio.vercel.app) |
| [explore](https://github.com/winterholic/design-system-static-kit-explore) | 완성된 디자인 탐색 | [열기](https://design-system-static-kit-explore.vercel.app) |
| [developer](https://github.com/winterholic/design-system-static-kit-developer) | REST API, MCP 서버, CLI와 규약 문서 | [열기](https://design-system-static-kit-developer.vercel.app) |
| qa (비공개) | 조합 검증과 진단 도구. 비공개, 로컬 전용 | [열기](https://design-system-static-kit-qa.vercel.app) |

처음이라면 [Hub](https://design-system-static-kit-hub.vercel.app)에서 시작하세요.

## 로컬 개발

Node 22.x가 필요합니다. **이 저장소만 clone해서는 빌드되지 않습니다.** 빌드에 필요한 두 입력이 Git에 포함되어 있지 않기 때문입니다.

| 입력 | 내용 | 확인 방법 |
|---|---|---|
| `vendor/core.tgz` | Core 2.1.0을 `npm pack`한 tarball | `MIGRATION-RECEIPT.json`의 `coreSha256` |
| `site/` | 미리 생성한 미리보기와 카탈로그 산출물 | `ARTIFACT-REQUIREMENTS.json`의 파일별 크기와 SHA-256 |

Core는 아직 npm에 게시되지 않았고, `site/`를 만드는 생성기도 공개 저장소에 없습니다. 이 점이 외부 기여자에게 가장 큰 제약이며, 해결 방법(Core 게시, 입력 재생성 도구 공개)은 아직 정해지지 않았습니다.

메인테이너가 입력을 붙이는 순서는 다음과 같습니다.

1. [Core 저장소](https://github.com/winterholic/design-system-static-kit-core)를 2.0.0 커밋으로 checkout하고 `npm pack`을 실행해 나온 tarball을 `vendor/core.tgz`로 복사합니다. 같은 바이트가 나오는지 `shasum -a 256`으로 확인합니다.
2. 비공개로 보관한 입력 묶음(`build-inputs.tar.gz`)을 저장소 루트에 풉니다. `site/`만 생기며 Git에는 올라가지 않습니다(`.gitignore`).
3. 아래 명령을 실행합니다.

```sh
npm run verify:inputs
npm ci
npm run test:owner
npm run build
npm --workspace apps/web run start -- --port 3000
```

`npm run verify:inputs`는 두 입력이 기대한 바이트와 같은지 먼저 검사하고, 다르면 첫 불일치 파일을 알려 주며 멈춥니다.

브라우저 테스트는 서버를 띄운 뒤 `APP_BASE_URL=http://127.0.0.1:3000 npm --workspace apps/web run test:e2e`로 실행합니다. 정적 생성되는 축 페이지가 있으므로 형제 앱 origin 변수는 빌드 전에 설정하고 실행 때도 같은 값을 유지하세요.

다른 앱으로 이동하는 링크는 빌드와 실행 환경의 `STATIC_KIT_<APP>_ORIGIN` 변수(예: `STATIC_KIT_STUDIO_ORIGIN`)로 켭니다. 값은 HTTPS origin이어야 하고(로컬 테스트에서는 loopback HTTP), 설정하지 않으면 그 링크는 비활성으로 표시됩니다.

## 기여

[CONTRIBUTING.md](CONTRIBUTING.md)를 먼저 읽어 주세요. 이 프로젝트는 카탈로그 밖의 값을 허용하지 않는 것(anti-slop)과 모든 재료를 Core 카탈로그에 두는 것(catalog-only)을 원칙으로 합니다.

## 라이선스

[MIT License](LICENSE)입니다.

## Typography V2
[상세 설계](docs/TYPOGRAPHY-V2.md) · [Material System V2](https://github.com/winterholic/design-system-static-kit-core/blob/main/docs/MATERIAL-SYSTEM-V2.md). 기존 서체·역할·숫자 체계 보존, 실제 로드된 폰트 및 다국어·표현력 검증. 파일럿 진행: [2026-12-29 증거](docs/typography-v2-pilot-2026-12-29.md)(TY2-00, 02, 03, 04 일부).

## Performance V2 연계 (2026-12-29, 설계)
[Performance Architecture V2](https://github.com/winterholic/design-system-static-kit-core/blob/main/docs/PERFORMANCE-ARCHITECTURE-V2.md) · [Artifact & Distribution](https://github.com/winterholic/design-system-static-kit-core/blob/main/docs/performance-v2/ARTIFACT-DISTRIBUTION.md). PF2-10: actual loaded-font representative captures, avoid loading every font on catalogue browse; selected font rights/fidelity/loading verified at detail/actual usage. 기존 기능과 실제 품질 유지, static-first/local-first, 별도 backend/DB 기본 도입 금지. 제품 구현 및 성능 검증/배포 미완료.
