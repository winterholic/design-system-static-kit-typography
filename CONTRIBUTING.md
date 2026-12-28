# 기여 안내

Static Kit에 관심을 가져 주셔서 고맙습니다. 아래 원칙을 지키는 기여만 병합합니다.

## 디자인 작업의 필독 기준 (2026-12-28)

디자인 재료, 페이지, 조립 규칙, 품질 검사, 툴킷 UI를 변경할 때 아래 Core 정본을 먼저 읽습니다.

- [공통 설계 철학](https://github.com/winterholic/design-system-static-kit-core/blob/main/docs/DESIGN-PHILOSOPHY.md)
- [디자인 의사결정 핸드북](https://github.com/winterholic/design-system-static-kit-core/blob/main/docs/design/DECISION-HANDBOOK.md) 및 [표현 계열](https://github.com/winterholic/design-system-static-kit-core/blob/main/docs/design/EXPRESSION-FAMILIES.md)
- [품질 심사 규약](https://github.com/winterholic/design-system-static-kit-core/blob/main/docs/DESIGN-QUALITY-REVIEW.md) 및 [구현·공개 운영 규약](https://github.com/winterholic/design-system-static-kit-core/blob/main/docs/design/IMPLEMENTATION-GOVERNANCE.md)

무의미한 과잉과 무의미한 제거를 모두 실패로 봅니다. 카드/장식 개수나 특정 스타일을 좋은 디자인의 절대 기준으로 사용하지 않습니다. 변경 전후 실제 화면에서 정보 위계, 사용 과업, 시각적 표현과 경험, 반응형, 기존 장점 보존 여부를 확인합니다. 새 품질 게이트는 구현 및 검증 전까지 통과를 주장하지 않습니다. 레거시 호환성과 신규 공개 추천 승인은 분리합니다.

## 먼저 알아 둘 것

- **이슈로 먼저 이야기하세요.** 큰 변경은 구현 전에 방향을 맞춥니다. PR은 한 가지 목적으로 작게 만드세요.
- **앱 저장소는 비공개 입력이 있어야 빌드됩니다.** `vendor/core.tgz`(Core tarball)와 `site/`(생성 산출물)는 Git에 없고, 입력을 재생성하는 공개 도구도 아직 없습니다. 앱 변경 PR은 메인테이너가 입력을 붙여 검증하므로, 로컬에서 확인한 범위와 하지 못한 범위를 PR에 적어 주세요. Core, Hub는 이 저장소만으로 테스트됩니다.

## 원칙

1. **anti-slop.** AI가 찍어낸 티가 나는 화면(과장된 카피, 이모지 불릿, 균일한 카드 격자, 의미 없는 장식)을 프롬프트로 부탁하지 않고 코드로 막습니다. 새 규칙은 앱이 아니라 Core의 검증과 컴파일 단계에 넣고, 막지 못하는 것은 문서의 한계 항목에 적습니다.
2. **catalog-only.** 화면은 Core 카탈로그에 있는 값만으로 조립됩니다. 임의 HTML, CSS, 스크립트, unknown props, 카탈로그 밖의 토큰 값을 입력으로 받는 우회로를 만들지 마세요. 새 재료는 검증, 렌더, 사용 의도, 출처, 계약 테스트를 한 변경으로 Core에 추가합니다.
3. **앱은 Core의 공개 진입점만 씁니다.** `@winterholic/design-system-static-kit/service`와 `/edit`만 import하고, `src/` 안쪽 경로나 Core 로직의 복제를 만들지 않습니다.
4. **기존 출력은 바꾸지 않습니다.** Core의 고정 예제(85개)와 기존 카탈로그 id, seed는 그대로 통과해야 합니다. 새 동작은 추가로 넣고, 기존 입력을 깨는 규칙은 먼저 경고로 도입합니다.

## 변경하기 전에

- 테스트는 변경과 함께 추가합니다. 통과시키려고 테스트를 약하게 고치지 않습니다. 동작을 의도해서 바꿨다면 이유를 PR에 적습니다.
- 화면을 바꿨다면 390px과 1440px에서 직접 확인하고, 가로 스크롤이 생기지 않는지 봅니다.
- `site/`, `vendor/`, `.env*`, 테스트 산출물, 인증 정보는 커밋하지 않습니다.
- 다른 프로젝트의 코드, 디자인 토큰, CSS, 문구, 아이콘을 복사하지 않습니다. 라이선스가 MIT와 맞지 않거나(예: AGPL) 출처를 알 수 없는 자산은 받지 않습니다. 설계 아이디어를 참고했다면 PR에 밝혀 주세요.
- 화면 문구는 한국어로, 짧고 자연스럽게 씁니다. 과장하는 말과 이모지는 쓰지 않습니다.
- 커밋 메시지는 Conventional Commits 형식을 권장합니다(예: `fix: palette card overflow at 390px`).

## 라이선스

기여한 내용은 저장소의 [MIT License](LICENSE)로 공개되는 데 동의한 것으로 봅니다.
