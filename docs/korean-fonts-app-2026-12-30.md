# Typography 앱: 한글 서체 반영 (2026-12-30)

작업 위치: worktree `typography-kofonts`(브랜치 `v2-kofonts-app`, 시작점 821e590). Core는 읽기만 했다(main 537f520). 이 문서는 발견·변경·검증을 생기는 즉시 덧붙인다. 관찰과 판정을 구분하고 확인하지 못한 것은 "확인 못함"으로 적는다.

## 1. Core 동기화

- 관찰: worktree에는 `vendor/`와 `site/`가 없었다(둘 다 gitignore). `site/`(previews 18개)는 메인 저장소 `typography/site`에서 복사했고, `vendor/`는 새로 만들었다. 메인 저장소 `typography/vendor`는 읽기만 했다.
- 관찰: 메인 저장소의 기존 `vendor/core.tgz` sha256은 영수증의 `e895e00d...`와 일치한다.
- 조치: Core에서 `npm pack`(2.1.0, 파일 380개)한 tgz를 `vendor/core.tgz`로 두었다. sha256 `871cac87af444a8776b3f38ff3c5ffc6bb569d5f8f7912f7567a06a646f1330c`, 1,534,727 B(기존 1,219,286 B).
- 관찰: 새 패키지 `SOURCE.json`은 기존과 필드 값이 같다(sourceCommit 4a4bc25 등). 패키지 버전도 2.1.0 그대로라 `package-lock.json`의 version은 같고 integrity만 바뀐다.
- 관례(Studio·Typography의 이전 "consume Core 2.1.0 tarball" 커밋과 같음): `MIGRATION-RECEIPT.json`의 `coreSha256`(최상위와 `localValidation`)와 `package-lock.json`의 integrity만 갱신한다.
- 조치: `MIGRATION-RECEIPT.json`(2곳), `package-lock.json`(integrity 1곳: `sha512-ykSJdcuT...`, `openssl`로 계산한 값이 `npm pack` 출력과 일치)을 갱신했다.
- 검증: `npm ci` 성공(0 vulnerabilities), `node scripts/verify-build-inputs.mjs` -> `{"coreSha256":"871cac87...","prepared":18,"additional":6,"verified":true}`.
- 관찰: 로컬 node는 v26.9.0이고 package.json engines는 22.x다(영수증은 22.24.0으로 검증했다고 적었다). 22.x가 이 PC에 없어서 26.9.0으로 모든 검증을 돌렸다. `npm ci`는 engines 경고 없이 통과했다. 확인 못함: node 22에서의 동작.
- 관찰: 새 Core 패키지의 `queryMaterials({view:'typography'}).webfonts`는 5개 레코드다(pretendard, notoSerifKr, ibmPlexSansKr, nanumMyeongjo, jetbrainsMono). Plex는 `files` 4개, Nanum은 `files` 2개, 나머지는 `file` 하나다. `type-system`은 41개에서 45개로 늘었다(새 4개는 태그 `opt-in`).

## 2. 자산과 /fonts 라우트

- 복사(바이트 그대로, `core/assets/fonts/` -> `apps/web/assets/fonts/`). sha256은 Core 레코드 `files[].sha256`와 모두 일치(`lib/font-allowlist.unit.mjs`가 이 대조를 매번 한다).

| 파일 | sha256 |
|---|---|
| IBMPlexSansKR-Regular.woff2 | fd8843c1b203932625ec1d5da98618530d2fe266005258aa44a2fbaf43a4ff07 |
| IBMPlexSansKR-Medium.woff2 | 97d58e8c88d28d4b66d65df6823902e8c80e68d2055a7529968a084e13c625c5 |
| IBMPlexSansKR-SemiBold.woff2 | c90bb224a0e9287941ad5b6076ac2a5988aa58d1feb28690b90d3a02d73707f6 |
| IBMPlexSansKR-Bold.woff2 | 05d61961b60bcca5036f0140f989472c580cd6c42e203b1302208351d58fc20a |
| NanumMyeongjo-Regular.woff2 | 52d27bf4ee205020a4aa9eb19ef4835e4aa04a94f7742b13e69e5c8b9a74072a |
| NanumMyeongjo-Bold.woff2 | 65c47ec072dd91cbaac538f4482be3185fb0896b5f3909aa8a9834604b1eec08 |
| IBMPlexSansKR-OFL.txt | 7e6b2818edbd8f6a01ae80641cc8f16a51080d08fb4e532be3a0b6f74adb07da |
| NanumMyeongjo-OFL.txt | 8eb1c1019fe7fe6d0b6e7d7bbbba1d9cbdd969d8c5f26455708f6cfb8a77284c |

- 변경 `app/fonts/[file]/route.ts`: 하드코딩 `FONT_ASSET_PATHS`(파일 3개)를 없앴다. 허용 목록은 새 `lib/font-allowlist.mjs`가 재료 레코드의 `files` 전부(없으면 단일 `file`)로 만든다. 자산 경로는 허용된 이름만 `apps/web/assets/fonts/<이름>`, `assets/fonts/<이름>`에서 찾는다. 허용 목록 밖은 404, 허용됐지만 파일이 없으면 404, wOF2 시그니처나 sha256이 레코드와 다르면 500이라는 기존 동작은 그대로다. `X-Font-SHA256`은 이제 레코드가 아니라 요청한 파일의 sha256이다(다중 파일 레코드에서 첫 파일의 해시가 나가는 것을 막는다).
- 변경 `ARTIFACT-REQUIREMENTS.json` `additionalInputs`: 새 자산 8개를 git blob sha·크기와 함께 추가했다(기존 6개와 같은 방식, `verify-build-inputs`가 빌드 전에 확인).
- 관찰: `next.config.mjs`의 `outputFileTracingIncludes['/fonts/[file]']`가 `./assets/fonts/*.woff2`라서 새 woff2도 추적에 들어간다(빌드 뒤 NFT로 확인: 아래 4절).
- 관찰(빌드 경고): 처음에는 `join(FONT_ASSET_DIRS의 dir, file)` 형태로 썼더니 `next build`가 "Dynamic filesystem access causes tracing of the whole project" 경고를 냈다(프로젝트 전체 추적). `join(process.cwd(), 'apps/web/assets/fonts', file)`처럼 폴더를 정적으로 인라인하자 경고가 사라졌다(허용된 이름만 들어오므로 경로 이탈 없음).
- 변경 `lib/type-export.mjs`: 번들 웹폰트 라이선스 문구가 `파일 <대표 파일 하나>`만 적던 것을 `files` 전부 적도록 고쳤다(Plex 4개, Nanum 2개).

## 3. 화면 반영

- 관찰: 카탈로그(`?view=catalog`)는 Core의 type-system 전수를 `materials('type-system')`로 읽으므로 새 4개(플렉스 원장, 플렉스 안내서, 명조 보고서, 명조 에세이)가 코드 변경 없이 목록에 들어온다(45개, 24개씩 2쪽 -> 24 + 21). 상세 Specimen의 웹폰트 토글과 "불러오는 서체: 이름(라이선스)" 표기도 `selected.webfont.families`를 읽는 기존 구조라 그대로 새 서체를 보인다.
- 변경: 41이 박혀 있던 화면 문구(제목 lead는 `all.length`, metadata description은 45)와 시험의 41(unit 2곳, e2e 6곳)을 45로 바꿨고, 2쪽 카드 수 17을 21로 바꿨다.
- 변경 `?view=directions`: 기존 9개 측정 방향은 그대로 두고(구조축 3개 이상 차이 규칙과 6~9개 한도가 측정 근거와 묶여 있다), 아래에 "한글 웹폰트 시스템 4개 (옵트인)" 구역을 새로 만들었다(`features/typography/directions.mjs`의 `KOREAN_WEBFONT_SYSTEMS`, `data-testid="type-korean-webfont-grid"`). 같은 말뭉치·같은 Core 컴파일 영역을 쓰도록 카드 렌더를 `DirectionCard`로 뽑아 두 구역이 공유한다. 이 4개는 측정을 돌리지 않았으므로 측정값(dl)은 없고 화면에 그렇게 적었다.
- 변경: 웹폰트 꺼짐 안내문이 "Pretendard GOV 약 1.75MB"로 박혀 있던 것을 Core 레코드의 `files[].bytes`로 계산한 문구로 바꿨다(다중 파일은 "N굵기, 모두 X MB 중 화면에 쓰이는 굵기만").
- 원칙 유지: 웹폰트는 기존과 같은 `webfonts=1`일 때만 카드에 `@font-face`가 들어간다. 기본 화면은 `/fonts/` 요청 0건이어야 한다(4절에서 실측).
- 라이선스 표기 문서: README·CONTRIBUTING에는 서체별 라이선스 목록이 없었다(`grep`으로 확인). 라이선스 문구는 `apps/web/assets/fonts/*-OFL.txt`와 화면의 "불러오는 서체: 이름(OFL-1.1)", 내보내기 텍스트의 "번들 웹폰트 라이선스"가 전부라서 이 세 곳만 새 서체를 반영한다. OFL 파일은 `public/fonts/`로 복사되어 `/fonts/<서체>-OFL.txt`로 내려받을 수 있다(4절 curl).
- 관찰(시험이 잡은 것 1): 기존 방향 e2e가 `[data-direction]`을 세어 9개를 기대했는데 새 구역 카드가 같은 속성을 달아 13개가 됐다. 새 구역 카드는 `data-korean-webfont`를 쓰도록 바꿔 측정 방향 9개와 섞이지 않게 했다.
- 관찰(시험이 잡은 것 2, Core 사실): 웹폰트를 끈 카탈로그 카드에서 `doc-myeongjo-essay`는 `doc-essay`와 제목·본문 서체 스택, 크기, 굵기, 행간, 자간이 전부 같다(시스템 서체 대체 스택이 같기 때문). "45종이 모두 다른 서명" 시험은 44종 구분이 되어 실패했다. 판정: 이는 Core 데이터의 성질이라 앱에서 고칠 일이 아니다. 시험을 "이 한 쌍만 같고 나머지 44종은 모두 다르다"로 바꿨다(다른 쌍이 같아지면 깨진다). 웹폰트를 켠 상태에서는 둘의 서체가 다르다(Nanum Myeongjo 대 시스템 명조).

## 4. 검증 (모두 이 worktree, node v26.9.0)

### 4.1 unit·typecheck·빌드

- unit: `npm run test:owner` -> `ℹ tests 19 / ℹ pass 19 / ℹ fail 0` (기존 14 + 허용 목록 4 + 한글 웹폰트 시스템 1. 시험 파일: `lib/font-allowlist.unit.mjs` 신규, `type-directions.unit.mjs`에 1건 추가).
- typecheck: `npm --workspace apps/web run typecheck` 종료 코드 0.
- 빌드: `rm -rf apps/web/.next && npm run build` 성공(Compiled successfully, 5개 정적 페이지, 라우트 표 기존과 같음, 경고 없음).
- 관찰(NFT): `.next/server/app/fonts/[file]/route.js.nft.json`에 woff2 9개(기존 3 + Plex 4 + Nanum 2)가 들어 있다. `apps/web/public/fonts/`에는 OFL txt만 있고 woff2 중복은 없다(공개 경로로 우회되면 `?fail=1`과 해시 검사를 피하므로 의도된 상태).

### 4.2 e2e (운영 빌드 `next start`)

- 방식: playwright 설정은 `APP_BASE_URL`(기본 http://127.0.0.1:3333)만 요구하고 `PLAYWRIGHT_CHROMIUM_EXECUTABLE`은 선택이다. 포트 3601에 `next start -p 3601 -H 127.0.0.1`을 띄우고 `APP_BASE_URL=http://127.0.0.1:3601 npx playwright test`로 돌렸다(끝나고 3601 종료, 다른 포트·프로세스는 건드리지 않았다).
- 결과: 24 passed (기존 21 + 새 3). 첫 실행은 17 passed / 4 failed였고 실패 원인은 위 3절의 두 가지(방향 속성 충돌, 카드 서명 중복 한 쌍)였다. 고친 뒤 재실행해서 24/24.
- 새 e2e(`e2e/typography-directions.spec.mjs`): (1) 기본 `?view=directions`는 `/fonts/` 응답 0건, `document.fonts` loaded 0개, 새 구역 카드 4개 / 측정 방향 9개 유지. `webfonts=1`이면 Plex 3굵기와 Nanum 2굵기가 전부 200이고 `document.fonts`에서 `IBM Plex Sans KR 400`, `Nanum Myeongjo 400·700`이 loaded이며 가로 넘침 없음. 390·1440 두 폭. (2) 허용 목록 밖 이름 404, 허용된 이름과 OFL 원문 200.

### 4.3 브라우저 실측(운영 빌드, Chromium 1248, 스크립트는 저장소 밖 scratchpad)

- 기본 `?view=directions`(1440): `/fonts/` 응답 0건, `document.fonts` 0개. 웹폰트 꺼짐 안내문 5개(Pretendard 1 + 새 4)가 각 서체와 크기를 보인다. 카탈로그 `?view=catalog`: "45개 결과 · 1/2쪽", 폰트 0건.
- `?view=directions&webfonts=1`(390·1440 동일): 응답 200 7건(`IBMPlexSansKR-{Regular,Medium,SemiBold,Bold}`, `NanumMyeongjo-{Regular,Bold}`, `PretendardGOVVariable`). `document.fonts`: Plex 400·500·600·700 loaded, Nanum 400·700 loaded. 가로 넘침 0.
- "₩128,400,000 −3.2%" 렌더(카드의 숫자 역할·본문 역할 스타일을 복사한 `<p>`를 카드 안에 주입하고 CDP `CSS.getPlatformFontsForNode`로 글리프별 실사용 서체를 읽음, 두 폭 결과 동일):

| 시스템 | 역할 | ₩128,400,000 | −3.2% |
|---|---|---|---|
| work-plex-ledger | numeric | IBM Plex Sans KR 웹폰트 12자 | IBM Plex Sans KR 웹폰트 5자 |
| doc-plex-guide | body | IBM Plex Sans KR 웹폰트 12자 | IBM Plex Sans KR 웹폰트 5자 |
| doc-myeongjo-report | numeric | IBM Plex Sans KR 웹폰트 12자 | IBM Plex Sans KR 웹폰트 5자 |
| doc-myeongjo-report | body | NanumMyeongjo 웹폰트 1자(₩), Iowan Old Style 시스템 11자 | Iowan Old Style 시스템 5자 |
| doc-myeongjo-essay | body | NanumMyeongjo 웹폰트 1자(₩), Iowan Old Style 시스템 11자 | Iowan Old Style 시스템 5자 |

- 판정: Core 증거 문서의 결론이 앱 운영 빌드에서도 같다. Plex 시스템은 ₩와 −를 대체 폰트 없이 그리고, 나눔명조 본문은 ₩만 나눔명조이며 −와 숫자는 시스템 세리프가 그린다(원본에 −가 없다. 화면 설명문에도 적었다). 나눔명조 시스템의 숫자·표는 Plex가 맡는다(numeric 행).
- 확인 못함: work-plex-ledger의 body 역할 주입은 가장 가까운 문단 선택이 의도와 달라(굵기 600이 나옴) 표에서 뺐다. 이 역할의 글리프 확인은 numeric 행이 대신한다.
- 스크린샷(저장소 안, `docs/korean-fonts-2026-12-30/`): `directions-work-plex-ledger-{390,1440}.png`, `directions-doc-myeongjo-report-{390,1440}.png`. 카드 하나씩이고 주입한 "₩128,400,000 −3.2%"가 숫자 아래 줄에 있다. 두 장(plex 1440, myeongjo 1440)은 직접 열어 봤고 나머지 390 두 장은 열지 않았다. 카드가 그리드 열 폭이라 1440 뷰포트에서도 카드 폭은 약 516px이다.
- 관찰: 카드 아래 "Core 컴파일" 미리보기 썸네일은 Core가 만든 문서라 앱 웹폰트가 적용되지 않는다(기존 Pretendard 카드도 같다). 이번 작업에서 바꾸지 않았다.

### 4.4 negative control (운영 빌드, curl)

| 요청 | 결과 |
|---|---|
| `/fonts/IBMPlexSansKR-Light.woff2`, `NanumMyeongjo-ExtraBold.woff2`, `unknown.woff2`, `..%2Fpackage.json` | 404 (4건 모두) |
| `/fonts/IBMPlexSansKR-Regular.woff2?fail=1` | 404 no-store |
| 허용된 6개 woff2 + 기존 Pretendard·JetBrains Mono | 200 `font/woff2`, 본문 바이트·`X-Font-SHA256` 일치 |
| `NanumMyeongjo-Bold.woff2`를 잠시 치움(허용되지만 파일 없음) | 404 (성공으로 위장하지 않음) |
| 같은 파일 끝에 1바이트를 덧붙임(해시 불일치) | 500 integrity failed |
| 파일 복원 후 | 200, sha256 `65c47ec0...` 복원 확인 |

- 브라우저에서 `/fonts/*.woff2`를 `?fail=1`로 바꿔 요청했을 때: 응답 404 7건, `document.fonts`는 Plex·Nanum·Pretendard 모두 `error`, 본문 텍스트는 그대로 읽히고 가로 넘침 0. 대체 서체로 내려가는 기존 원칙이 새 서체에도 유지된다.
- 하지 않은 것: 이전 라우트(허용 목록이 파일 하나)로 되돌려 새 시험이 실제로 실패하는지 보는 대조(확인 못함: 빌드를 한 번 더 돌려야 해서 생략. 대신 허용 목록 밖 404와 누락 404는 위처럼 직접 관찰했다).

## 5. 남은 일·주의

- 확인 못함: node 22.x에서의 동작(이 PC는 26.9.0만 있음).
- Plex 4굵기 전부 로드된다(500은 doc-plex-guide의 numeric 등에서 쓰임). 한 화면에 새 시스템 4개와 Pretendard를 함께 켜면 woff2 합이 약 4.4MB(Plex 1.62 + Nanum 1.09 + Pretendard 1.75)다. `webfonts=1`을 끄면 0바이트로 돌아간다. 서브셋은 Core 결정(RFN) 때문에 하지 않는다.
- 측정 방향(구조축 3개 차이 규칙)에는 새 4개를 넣지 않았다. 넣으려면 `scripts/ty2` 측정을 다시 돌려 `direction-evidence.json`을 갱신해야 한다.
- push·merge·배포는 하지 않았다. `vendor/core.tgz`와 `site/`는 gitignore라 커밋하지 않는다.
