# Typography V2 — 실제 서체 표현과 읽기 경험
2026-12-29 · 설계. [Material System V2](https://github.com/winterholic/design-system-static-kit-core/blob/main/docs/MATERIAL-SYSTEM-V2.md).
## 1. Preserve the good foundation
Current Core src/platform/type.mjs and data/type-materials.mjs/type-systems.mjs separate facePairing, roleScale and numerals, support 27 roles derived from base roles, fluid mobile/desktop sizes, Hangul and hierarchy checks. This is stronger than a font list and should be preserved. Existing optional webfonts and system stacks mean two named systems can render the same effective fonts on some OS. Audit actual loaded faces and representative screenshots before counting independent design languages. Prior README 41 systems/18 presets is not visual proof.
## 2. Independent typography layers
Face: family, source/revision, actual glyph coverage, axes/instances, fallback chain, license. Pairing: independent title/body/UI/numeric/code choices with rationale. Role system: role-specific font, weight, width, optical size, line-height, tracking, sizes per region/container. Numerals: tabular/proportional, decimal alignment, fraction/percent/currency. Editorial composition: measure, paragraph rhythm, wrap, optical alignment, quote, caption, lists, multilingual punctuation. Adaptation: viewport/container, user zoom, long strings, locale and script. Complete type design = pinned combination, actual render/evidence. Do not make every font × scale combination a new independent design.
Proposed TypeDesign {ref,faceRefs,roleScaleRef,numeralPolicy,scriptCoverage,roleOverrides,variableAxes,readingMeasure,wrapPolicy,adaptiveRules,loadPlan,rights,fitNotes,specimenRefs}. Keep existing strict contract stable; optional flexible role recipes and overrides. A variable axis only declared if font supports it; missing optical/width/weight axis explicit. Do not fake condensed with transform or synthesize unavailable weights by default. Set actual font style and verify.

## 3. Expression coverage
| Type language | Intended use | Key decisions |
|---|---|---|
| operational dense | tables/forms/code consoles | high legibility at supported sizes, tabular digits, compact line rhythm |
| product neutral | app UI and multi-language | predictable roles, balanced sizes, actual fallback |
| humanist warm | personal/community/health | open glyphs, calm rhythm, readable controls |
| editorial literary | essays, news, brand story | serif/sans contrast, measure, quote/caption and section rhythm |
| geometric brand | portfolio/products | distinct display proportions, balanced UI text |
| expressive display | campaigns and creative media | contrast, deliberate wrapping, large type/variable width, not body |
| premium restrained | boutique commerce | contrast between editorial type and precise details |
| technical numeric | financial/research | aligned digits, units, signs, tabular comparison and code |
| multilingual | Korean/Latin and additional scripts as verified | effective glyph metrics, fallback, locale-specific breaks |
These are starting research directions, not hard domain→font mapping. Same brand can combine expressive display with productive UI; preserve hierarchy in context. Study Carbon productive/expressive, Apple HIG typography, professional editorial and multilingual specimens; use rights-cleared fonts, no commercial fonts copied. [Carbon](https://carbondesignsystem.com/), [Apple HIG](https://developer.apple.com/design/human-interface-guidelines/), [Google Fonts](https://fonts.google.com/), [W3C Korean layout requirements](https://www.w3.org/TR/klreq/). Confirm current license and actual support separately.

## 4. Font and multilingual QA
Record source URL, version/hash, license, web embedding/redistribution/subsetting/modification rights, glyph coverage, size, format, actual fallback, offline behavior. System fonts not redistributed. Self-host only where rights allow; pin files, preload only measured critical subset, no external service dependency by default. Browser capture after font load plus fallback test; record computed style and effective rendered font evidence where tooling supports (computed family alone not proof of glyph font). Compare Mac/Windows and mobile where feasible, actual unsupported platform labeled. 
Corpus: short title, long Korean compound/word, English heading, mixed Hangul/Latin/numeric, punctuation, ₩/$/percent, decimals/negative, timestamp, form error, table, paragraph, code. Include bold/italic availability, missing glyph, variable axis extremes, long user strings, 200% zoom/reflow, text-spacing overrides, narrow containers. Distinguish semantic heading level from visual size. Avoid hard font-size minimum as universal WCAG claim; measure actual readability and relevant requirements. Existing Hangul floors stay strict. Text not clipped by fixed height, line wrap not hidden critical data. Preserve readable line measures and rhythm, allow deliberate typographic breaks in expressive headlines with narrow fallback. 
## 5. Specimens and discovery
S1 role specimen with actual text and font, S3 same corpus and viewport across systems, actual font status visible, S4 real UI/long read/financial table, S6 flagship exact refs. Expose search by script, role, reading mode, density, numerals, expressive characteristics, supported variable axes, actual webfont availability, rights, fallback. Search intent "긴 한글 타이틀이 예쁘고 숫자도 잘 읽히는 상점" not just font names. Show tradeoffs and meaningful alternatives. No visual approval from nominal family or preset name. Compare type systems that collapse on fallback and flag duplicates in that environment. 
## 6. Work
TY2-00 audit actual faces, previews, versions; TY2-01 reference/corpus/rights inventory; TY2-02 role/face/variable axis contract and native pilot; TY2-03 6–9 meaningful type directions with actual comparative specimens; TY2-04 loading, multilingual and zoom tests; TY2-05 discovery, type recipes, exact export; TY2-06 professional contextual/flagship review and deployment parity. All TODO; Core MV2-08. Counts are candidate pilot scope, not approval targets. 

## 7. Gold fixture and contract link
[Gold Quality Casebook](https://github.com/winterholic/design-system-static-kit-core/blob/main/docs/material-v2/GOLD-QUALITY-CASEBOOK.md) G08–09 defines same-corpus comparisons and effective-font evidence. Freeze actual font files/rights, text and viewport. If fallback makes distinct systems visually identical, flag actual scope, do not count names as diversity. [Implementation Contract](https://github.com/winterholic/design-system-static-kit-core/blob/main/docs/material-v2/IMPLEMENTATION-CONTRACT.md) governs exact font/material selection, affected region and evidence invalidation. Pending verification.

## Material-first Presentation 연계 (2027-01-01)

[Material-first Presentation 공통 실행 규약](https://github.com/winterholic/design-system-static-kit-core/blob/main/docs/MATERIAL-SYSTEM-V2.md)의 해당 owner 실행 범위 및 MPP-00~06을 적용한다. 타입 시스템 자체의 조형·굵기·크기·행간·자간·한글/영문/숫자와 실제 위계가 읽히는 제목과 문단을 대표 견본으로 제공한다. 전체 웹페이지 축소를 서체 견본으로 대체하지 않는다. 동일 문장과 너비의 비교 및 실제 loaded font/fallback 표시, 확대·반응형·다국어와 export 일치를 검증한다. 목록에 모든 폰트 런타임을 올리지 않고 승인된 실제 렌더 artifact를 우선, 상세에서 필요한 폰트만 로드한다.

사용자 승인 방향에 따른 P0 공개 게이트이며, 구현·실측·시각 승인·배포 완료를 의미하지 않는다.
