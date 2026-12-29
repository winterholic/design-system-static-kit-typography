# Typography V2 gold pilot 증거 (2026-12-29)

브랜치 `v2-typography`. 범위는 TY2-00, 02, 03, 04와 재료 감사(측정만)다. TY2-01, 05, 06은 하지 않았다. 시각 승인은 주장하지 않는다.
측정 환경: Chromium 156.0.8078.4(Playwright), macOS(darwin), Node v26.9.0(프로젝트는 22.x 요구). 아래 "유효 서체"는 `CSS.getPlatformFontsForNode`로 잰 실제 글리프 출처다. Windows, Linux, 모바일 실기기는 측정하지 못했다(확인 못함: 이 환경의 Chromium은 macOS 서체만 본다).
원자료는 `docs/typography-v2-evidence/`, 측정 도구는 `apps/web/scripts/ty2/`에 있다.

## 문서와 코드가 다른 곳

| 문서 | 선택 | 이유 |
|---|---|---|
| 지시에 적힌 `core/docs/MATERIAL-ARCHITECTURE-V2.md` | `MATERIAL-SYSTEM-V2.md`와 `material-v2/*`(BENCHMARK-AND-EXECUTION MV2-08, GOLD-QUALITY-CASEBOOK G08/G09, SPECIMEN-QUALITY) | 앞의 파일은 존재하지 않는다. |
| README: 시스템 41개, 프리셋 18개, Core 2.0.0 | 시스템 41개, 프리셋 4개(erp, dashboard, document, marketing), Core 2.1.0 | `getTypePresets` 4개 반환, 벤더 tarball의 package.json이 2.1.0. README를 고쳤다. |
| Core `WEBFONT_LOADING`: 한글 서체는 부분 집합이 수백 KB라 unicode-range로 쪼개 필요한 조각만 받는다 | 한글 포함 파일이 1.75MB(Pretendard GOV), 2.06MB(Noto Serif KR) 하나씩이다. unicode-range는 이 파일을 받을지 말지의 문턱일 뿐 조각내지 않는다. | 실측(아래 TY2-04). Core 요구 2. |
| TYPOGRAPHY-V2: 선택한 서체의 권리와 충실도는 상세에서 확인 | 앱은 웹폰트를 켰을 때 `family(license)`만 보인다. 버전, sha256, 임베딩 권리, 파일 크기, 글리프 범위는 화면에 없다. | 코드 확인(`page.tsx` type-fontsource). 미완료: 화면 노출은 TY2-05 이후. |
| 계획: 한 방향 = 서체 조합 + 구조 | Core의 타입 시스템은 서체 이름 스택 15~16개로 환원된다. | 아래 TY2-00. |

## TY2-00 감사: 실제 서체와 앱이 보여주는 것

| 항목 | 실제 | 출처 |
|---|---|---|
| type-system 수 | 41개. role 27개, 역할 값 필드는 size, sizePx, weight, lineHeight, trackingEm, fontFamily, serif뿐 | `listPlatformMaterials`, specimen |
| 서로 다른 서체 스택 | 16개(display, body, numeric, code 역할 합산, 코드 스택 1개 포함). 코드 서체는 41개 모두 같은 스택이라 Menlo로 렌더 | material-audit.txt |
| 웹폰트 | 3개. Pretendard GOV 1.3.9, Noto Serif KR 2.001, JetBrains Mono 2.304. 모두 OFL-1.1, 라이선스 파일 동봉. 파일 sha256이 Core 메타데이터와 일치 | `shasum -a 256 assets/fonts/*.woff2` |
| 웹폰트를 가진 시스템 | 12개(`webfonts=1`을 켰을 때만 적용). 기본 출력은 전부 시스템 서체 | specimen `webfont.available` |
| 기본(시스템 서체) 유효 한글 글꼴 | 제목과 본문 합쳐 Apple SD Gothic Neo, AppleMyungjo 2종뿐. `ui-rounded`는 Chromium에서 Hiragino Maru Gothic ProN으로 풀리고 한글은 Apple SD Gothic Neo | measure.json |
| 굵기 | 450과 650을 쓰는 역할 항목이 164개(41개 시스템 전부). 정적 시스템 서체는 이 굵기를 그리지 못하고 450은 500, 650은 600 또는 700 면으로 붙는다(Helvetica Neue 40px 폭: 450=500=490.56, 600=650=700=506.17). 가변 웹폰트에서만 값이 그대로 적용된다 | weights.json |
| 가변 축 | 웹폰트 3개 모두 weight 축뿐(45–920, 200–900, 100–800). width, optical size 축은 데이터에도 계약에도 없다 | 웹폰트 메타데이터 |
| 숫자 정책 | tabular 28개, proportional 13개. 선언은 proportional인데 숫자 폭이 모두 같게 나온 시스템 2개(mkt-brand, work-product-humanist; Avenir Next, Seravek 계열 기본 숫자 폭이 이미 고정폭). 선언 tabular인데 폭 편차 1% 초과는 0개 | material-audit.txt |

앱 화면과 계획의 차이:
- 보임: 27개 역할의 실제 서체 렌더, 굵기와 다국어 줄, 숫자 표, Core 컴파일 버튼, 입력, 표(허용 맥락에서만), 4개 비교, 웹폰트 켜기.
- 없음: 효과적 서체 증거 표시, 서체 버전과 해시, 임베딩 권리, 파일 크기, 글리프 범위, 가변 축 범위, 대체 서체 경고(여러 시스템이 같은 서체로 수렴함을 알려 주는 표시).
- 이 파일럿에서 추가: `view=directions`의 방향별 "제목 서체(유효), 본문 서체(유효), 폭, 크기비, 숫자, 한글 목소리, 글꼴 경계" 표. 값은 측정 고정본이다(`direction-evidence.json`).

## TY2-02 role, face, 가변 축 계약

문서가 제안한 `TypeDesign{faceRefs, variableAxes, ...}` 새 계약은 Core를 고쳐야 해서 만들지 않았다(Core 요구 3). 대신 현재 데이터에서 드러나는 것을 정리했다.
- face: 웹폰트 메타데이터(family, version, sourceTag, covers, class, license, licenseUrl, file, weight 범위, unicodeRange, sha256, embeddingRights, subsetProcedure, fallbackStack)는 충분히 구조화돼 있다. 시스템 서체에는 이런 기록이 없다(이름 스택만).
- role: 27개 역할 각각 서체 스택, 굵기, 크기(모바일, 데스크톱 clamp), 행간, 자간을 가진다. width, optical size 필드는 없다.
- 가변 축: 선언은 weight 하나다. 없는 축을 흉내 내지 않는다(문서 지시와 일치: transform으로 좁은 폭을 만들지 않았다). 좁은 제목은 `Avenir Next Condensed` 같은 별도 면의 이름으로만 존재한다.

## TY2-03 타입 방향 9개

화면: `/materials/typography?view=directions`. 같은 말뭉치(GOLD-QUALITY-CASEBOOK G08/G09의 제목 한국어와 영어, 본문, `₩1,234,567 / −12.50% / 2026-12-29 09:30`, 4행 표)를 방향마다 해당 시스템의 Core 역할 스타일로 그리고, 같은 방향 카드 아래에 Core 컴파일 결과를 붙인다.
방향은 Core 시스템 하나를 대표로 고른 것이고 새 값을 만들지 않았다. 구분은 서체 이름이 아니라 측정한 구조축 10개로 했다: 제목 계열, 본문 계열, 한글 목소리(제목과 본문), 제목 폭(em/자), 숫자 정책, 디스플레이:본문 크기비, 읽기형(본문 17px 이상)인지 UI형인지, 제목 굵기, 글꼴 경계 유무. 두 방향이 3축 이상 달라야 별개로 세며, 9개 대표의 36쌍 전부가 통과했다(최솟값 3, `directions-distance.json`의 matrix. 단위 테스트가 이를 고정한다).

| 방향 | 대표 시스템 | 구조 근거(측정) |
|---|---|---|
| 운영 밀도형 | work-console | 중립 산세리프 제목, 크기비 2.64, 본문 14px, 고정폭 숫자, 한글 고딕 |
| 기하 브랜드형 | mkt-brand | Avenir Next 기하 제목, 크기비 4.21, 본문 19px, 비례폭 설정 |
| 에디토리얼 문학형 | doc-essay | 세리프 제목과 본문, 한글 AppleMyungjo, 본문 19px 행간 1.8 |
| 절제된 프리미엄형 | mkt-atelier | Didot 고대비 세리프 제목(굵기 500)과 산세리프 본문, 한글 제목 명조, 본문 고딕 |
| 좁은 상품형 | shop-catalog | 제목 폭 0.471 em/자(좁음), 고정폭 숫자 |
| 슬랩 디스플레이형 | work-dev-product | Rockwell 폭 0.605 em/자(넓음), 크기비 5.71 |
| 금융 숫자형 | work-finance-terminal | Charter 세리프 제목, 14px 산세리프 본문, 고정폭 숫자 |
| 둥근 부드러움형 | mobile-app | Hiragino Maru 한 가족, 본문 17px, 한글 본문도 둥근 면 |
| 다국어 고정형 | doc-handbook + 웹폰트 | Pretendard GOV 한 파일이 한글, 영문, 숫자를 모두 그림(글꼴 경계 없음) |

정직한 한계:
- 41개 중 35개는 9개 대표 중 하나와 구조축 차이가 2 이하(`near`)다. 6개(doc-edu-academic, doc-exp-mixed-serif, doc-finance-report, mkt-expressive, shop-luxury, work-product-soft)는 어느 대표와도 3 이상 달라 이번 9개에 포함되지 않았다. 9개는 분할이 아니라 후보 선택이다.
- 구조축 차이가 0인 쌍 3개(doc-edu-friendly와 work-dev-console, doc-magazine과 doc-modern, mobile-accessible과 work-finance-terminal), 차이 1 이하인 쌍 31개. 유효 제목 서체와 본문 서체가 완전히 같은 쌍은 0개다.
- "문학형, 프리미엄형"처럼 이름은 문서의 표현 계열을 따른 것이고 용도 매핑이 아니다. 문서의 "expressive display", "multilingual", "technical numeric" 중 expressive display는 slab 방향이 일부만 대신하며 Futura 기반 mkt-expressive는 대표에 없다.
- 다국어 고정형은 웹폰트를 켠 모드에서만 성립하므로 8개는 시스템 서체 기준, 1개는 웹폰트 기준이다. 8개의 독립성은 macOS에서의 측정이다. Windows, Linux에서 몇 개로 접히는지는 확인 못함(이 스택 15개 중 다수가 맨 앞에 macOS 전용 이름을 둔다는 것은 정적으로만 확인).
- 방향 카드의 숫자 역할은 Core 값 그대로인데 mkt-brand는 숫자 역할이 매우 커서 한 줄을 지배한다(스크린샷 관찰). Core 데이터 문제로 남겼다.
- 모바일 390px에서 Core 표 컴파일 썸네일은 1280px 이미지를 줄여서 글자가 읽히지 않는다(관찰). 미완료: 좁은 폭용 렌더.

### 같은 콘텐츠를 Core로 컴파일할 수 없는 이유 (Core 요구 1)

`assembleDesign`은 `type-system.contexts`를 하드 조건으로 건다. 어떤 purpose도 41개를 모두 받지 않는다.

| purpose | 받는 시스템 수 |
|---|---|
| saas-landing | 8 |
| work-dashboard | 17 |
| editorial-docs | 14 |
| commerce | 7 |

표 컴파일(`purpose:table.business`)은 context가 dashboard 14, listing 14, data 10개 시스템에서만 된다(general, docs, article 등은 0). 그래서 9개 방향 중 5개는 Core 표 컴파일을 보이고, 4개(기하, 문학, 프리미엄, 다국어)는 Core의 거부 이유를 그대로 보여 준 뒤 Core가 받는 첫 페이지 시나리오로 대신 컴파일한다. 이때 콘텐츠는 위 말뭉치와 다르다고 화면에 적었다. 말뭉치 자체는 Core의 specimen 역할 값으로 모든 방향에 동일하게 그렸다.

## TY2-04 로딩, 다국어, 확대 (실측)

### 폰트 바이트와 요청 수 (`loading.json`)

| 화면 | 폰트 요청 | 폰트 바이트(전송) |
|---|---|---|
| 카탈로그 | 0 | 0 |
| 타입 방향(기본) | 0 | 0 |
| 상세 doc-handbook, 시스템 서체 | 0 | 0 |
| 상세 doc-handbook, 웹폰트 | 2 | 1,802,366 (Pretendard 1,754,710 + JetBrains Mono 47,656) |
| 상세 doc-essay, 웹폰트 | 1 | 2,058,314 (Noto Serif KR) |

PF2-10("카탈로그 탐색에서 모든 폰트를 받지 않는다")는 충족한다. 방향 화면을 처음 만들었을 때 다국어 고정형 카드가 Pretendard 1.75MB를 자동으로 받는 것을 측정으로 발견해, 이제 `webfonts=1`을 켤 때만 받게 고쳤다. 폰트 응답은 `Cache-Control: public, max-age=31536000, immutable`이다. preload 링크는 없다.

### FOUT와 FOIT, 실패

- font-display는 `swap`(document.fonts에서 확인). 폰트 응답을 2.5초 지연시키고 0.6초에 본문을 보면 `visibility: visible`, 유효 서체는 대체 서체(`.SF NS`, `Apple SD Gothic Neo`)다. 3.5초 뒤에는 `Pretendard GOV Variable[web]`로 교체됐다. 즉 FOIT 없이 FOUT가 일어난다.
- 폰트 URL을 `?fail=1`(404)로 돌리면 FontFace 상태는 `error`, 본문은 보이고 대체 서체로 남는다.
- 대체 서체와 웹폰트의 폭 차이로 인한 레이아웃 이동은 측정하지 않았다(미완료: CLS 측정).

### 한글, 영어, 숫자 혼합과 글리프 경계

문장 `다람쥐 Hamburgefonstiv 2026년 ₩1,234,567 −12.50% 한글English123`의 글리프 출처(글리프 수):

| 구성 | 결과 |
|---|---|
| doc-handbook 시스템 서체 | .SF NS 51, Apple SD Gothic Neo 6 |
| doc-handbook + Pretendard | Pretendard 55, `.SF NS` 2 |
| doc-essay 시스템 서체 | Iowan Old Style 50, AppleMyungjo 7 |
| doc-essay + Noto Serif KR | Noto Serif KR 6, Iowan Old Style 50, AppleMyungjo 1 |
| 코드 `₩1,234 −12.50% 한글 const a = 1;` + JetBrains Mono | JetBrains Mono 27, Menlo 1, Apple SD Gothic Neo 2 |

발견: Pretendard 부분 집합은 `U+20A9`(₩)와 `U+2212`(−)를 포함하지 않는다(unicode-range에 없음). 웹폰트를 켜도 이 두 글자는 시스템 서체로 떨어져 금융 표에서 글꼴 경계가 생긴다. JetBrains Mono도 ₩는 Menlo다. Core 요구 4.

### 확대, 텍스트 간격 (`loading.json` zoom)

200%는 뷰포트 720 CSS px, 400%는 320 CSS px로 환산했다(기기 배율 보정). 카탈로그, 상세, 방향 세 화면 모두 100%, 200%, 400%에서 가로 스크롤 0, 잘린 텍스트는 시각 숨김 요소 외 0이다. 방향 화면은 처음에 400%에 WCAG 1.4.12 텍스트 간격(행간 1.5, 자간 0.12em, 단어 0.16em, 문단 2em)을 덮으면 표가 51px 넘쳤다(scrollWidth 363, clientWidth 320). 표를 `overflow-x:auto` 영역(키보드 포커스 가능)으로 감싸 고쳤고 재측정에서 모든 조합이 가로 스크롤 0이다. Playwright는 브라우저 줌 자체를 흉내 낸 것이며 사용자 글꼴 크기 설정과 다른 경로다(확인 못함: 글꼴 크기 설정 경로).

## 재료 감사 (측정만, 새 서체 없음)

- 사실상 중복: 유효 제목과 본문 서체가 같고 크기가 비슷한 쌍은 0개. 구조축 기준 근접 쌍은 위 TY2-03 한계 항목(31쌍, 동일 3쌍).
- 웹폰트를 켜면 본문 서체가 같아지는 묶음: Pretendard GOV로 doc-handbook, mkt-brand, mkt-launch, mobile-feed, work-insight 5개. Charter로 mobile-reader와 work-enterprise-formal, .SF NS로 shop-boutique와 work-dev-console. 이 상태에서는 이름이 달라도 서체는 같고 스케일만 다르다. 앱은 이를 알려 주지 않는다.
- 빈 영역(측정 근거):
  - 한국어 고대비 세리프 디스플레이: Didot, Baskerville 제목을 가진 6개 시스템이 있지만 한글 글리프는 전부 AppleMyungjo(범용 명조)에서 온다. Noto Serif KR 웹폰트도 굵기 축만 다른 같은 명조 계열이다. 한글 고대비 세리프는 없다.
  - 좁은 폭 한글 데이터 서체: 좁은 제목 서체 3개(mkt-exp-retro, shop-catalog, work-finance-numeric)의 라틴 폭은 0.44~0.47 em/자인데 한글은 0.72 em/자로 일반 고딕(0.74)과 같다. 라틴만 좁고 한글은 좁아지지 않는다.
  - 한글 글리프 출처 다양성: 시스템 모드에서 한글을 그리는 서체는 Apple SD Gothic Neo와 AppleMyungjo 두 종뿐이다(둥근 계열 제외).
  - 숫자 전용 서체: numeric 역할이 본문과 다른 서체인 시스템이 14개(Seravek와 Seravek Medium처럼 굵기 변종 포함 이름 기준)이고 코드 서체는 41개 모두 Menlo다. 고정폭 코드와 숫자 서체의 선택폭이 없다.
  - width, optical size 축: 데이터 없음.
- 라이선스: 웹폰트 3개는 Core 메타데이터와 동봉 OFL 파일로 확인. 시스템 서체(Helvetica Neue, Seravek, Avenir Next, Didot 등)는 재배포하지 않으며 사용권은 확인 못함: macOS 외 환경에서 제공 여부와 웹 임베딩 권리는 조사하지 않았다. 업스트림 저장소의 현재 라이선스 문구는 이 세션에서 대조하지 못했다(확인 못함: 외부 조회 안 함).

## 규모 측정 (합성 데이터, 측정 전용, 비공개)

Core 레지스트리에는 합성 레코드를 넣을 수 없어, 앱의 목록 경로(`listAllMaterials` 페이징, 검색과 계열 필터, 24개 쪽 자르기)를 합성 type 레코드로 돌렸다(`scale.json`, 30회, ms).

| 레코드 | 페이징 p50 | 문구 검색 p50 / p95 | 계열 필터 p50 | 검색+계열+24개 p50 |
|---|---|---|---|---|
| 41 | 0.00 | 0.01 / 0.01 | 0.00 | 0.00 |
| 1,000 | 0.00 | 0.23 / 0.30 | 0.02 | 0.04 |
| 10,000 | 0.02 | 2.25 / 2.62 | 0.18 | 0.40 |

실제 Core 호출은 41개 기준 목록 0.10ms, specimen p50 0.095ms, p95 0.228ms, 쪽당 24개 약 2.3ms이고 레코드 수와 무관하다. 한계: 서버 쪽 계산만 쟀다. 비교 화면(`TypeCompare`)은 전체 시스템 칩을 한 번에 렌더하므로 1만 개에서는 DOM이 O(n)으로 커진다(코드 확인, 브라우저 미측정). 합성 레코드로 Core 컴파일, 정렬, 접근성 목록은 시험하지 못했다.

## 검증

- 단위: `npm run test:owner` 변경 전 11 pass, 후 14 pass(새 `type-directions.unit.mjs` 3개), fail 0.
- e2e: `APP_BASE_URL=http://127.0.0.1:3561 npx playwright test` 변경 전 15 passed, 후 21 passed(새 `typography-directions.spec.mjs` 6개: 1440, 390 각각 3개).
- 빌드: `npm run build` 성공(변경 전후), `tsc --noEmit` 통과.
- 입력 검증: `node scripts/verify-build-inputs.mjs` 통과(`verified:true`).
- 스크린샷: scratchpad `v2/typography-shots/`의 `directions-{1440,390}.png`, `directions-top-{1440,390}.png`, `catalog-*`, `specimen-doc-handbook-webfonts-*`. 관찰(승인 아님): 1440에서 카드가 2열이며 Core 컴파일 영역이 카드 하단에 붙어 위쪽에 여백이 생긴다. 방향별 제목과 본문 서체 차이는 육안으로 구분된다. 390에서 Core 표 썸네일은 읽을 수 없는 크기다. 가로 스크롤은 두 폭 모두 0.
- Core 교체: Core main(`46d025c`)에서 `npm pack`한 tarball의 sha256은 `b2c42f21...`로 벤더본(`e895e00d...`)과 다르다. 두 tarball을 풀어 비교하면 type, font 관련 파일 차이는 0개이고 차이는 chart, art 등 다른 영역이라 교체하지 않았다. 영수증은 그대로다.

## Core 요구 (Core 저장소는 수정하지 않았다)

1. 타입 비교용 컴파일: type-system context 하드 게이트 때문에 같은 콘텐츠를 모든 시스템에 컴파일할 수 없다. 타입 비교 전용으로 `typeSystem`을 맥락과 무관하게 받는 미리보기 모드(또는 표, 카드, 본문을 담은 공통 context)가 필요하다.
2. 한글 서브셋 분할: 1.75MB, 2.06MB 단일 파일을 실제 unicode-range 조각으로 나누거나, 최소 상세 화면에서 필요한 조각만 받게 한다. `WEBFONT_LOADING`의 "수백 KB" 서술을 사실에 맞게 고친다.
3. 계약: width, optical size 축 필드와 `TypeDesign`의 `variableAxes`, `scriptCoverage`, 효과 서체 증거 필드. 450과 650 굵기를 정적 시스템 서체에 쓰는 역할 164개를 가변 웹폰트 조건부로 선언하거나 정적 면에 맞춘 값으로 바꾼다.
4. 글리프 범위: Pretendard GOV 부분 집합에 `U+20A9`(₩), `U+2212`(−)를 넣고, JetBrains Mono 코드 서체의 ₩ 처리를 정한다.
5. 재료 빈 영역: 한국어 고대비 세리프 디스플레이, 좁은 폭 한글 데이터 서체. 새 서체는 라이선스 확인(웹 임베딩과 재배포)이 필요하며 이 세션에서는 확인 못함.
6. 숫자: 선언 proportional이지만 숫자 폭이 같은 2개 시스템(mkt-brand, work-product-humanist)의 숫자 정책 검토. mkt-brand의 numeric 역할 크기 검토.

## 미완료

- TY2-01(참고 자료, 코퍼스, 권리 목록 전체), TY2-05(탐색, 레시피, 정확한 내보내기), TY2-06(전문 맥락 검토와 배포 동등성): 이번 범위 밖.
- Windows, Linux, 실기기 서체 비교와 접힘 개수: 확인 못함.
- 대체 서체와 웹폰트 간 CLS 측정, 사용자 글꼴 크기 설정 경로 확대, 390px에서 읽히는 Core 표 썸네일.
- 문서의 `TypeDesign` 계약과 앱 화면의 서체 버전, 해시, 권리 노출.
- 규모: 1만 레코드의 브라우저 DOM과 접근성 목록 응답.
