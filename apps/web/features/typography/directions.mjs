// TY2-03 타입 방향. 방향 = Core type-system 하나(대표)를 고른 것이며, 새 서체 값을 만들지 않는다.
// 같은 방향 안에서 대표가 아닌 시스템은 `near`에 둔다(측정에서 구조축 차이가 3 미만이라 별도 방향으로 세지 않은 것).
// 구조축 차이 계산과 근거는 scripts/ty2/direction-distance.mjs 와 docs/typography-v2-pilot-2026-12-29.md.
export const DIRECTIONS = Object.freeze([
  {id: 'operational-dense', label: '운영 밀도형', system: 'work-console', near: ['tech-erp', 'work-insight'], intent: '표·폼·콘솔. 본문 14px, 작은 제목 위계, 고정폭 숫자.'},
  {id: 'geometric-brand', label: '기하 브랜드형', system: 'mkt-brand', near: ['work-product-geometric', 'work-product-humanist'], intent: '큰 디스플레이와 읽기 본문 19px. 비례폭 숫자, 둥근 기하 비례.'},
  {id: 'editorial-literary', label: '에디토리얼 문학형', system: 'doc-essay', near: ['doc-newsroom', 'mobile-reader'], intent: '세리프 제목과 세리프 본문, 한글도 명조. 본문 19px 행간 1.8.'},
  {id: 'premium-restrained', label: '절제된 프리미엄형', system: 'mkt-atelier', near: ['doc-magazine', 'doc-modern', 'shop-boutique'], intent: '고대비 세리프 디스플레이 + 산세리프 상세. 가벼운 굵기 500.'},
  {id: 'condensed-commerce', label: '좁은 상품형', system: 'shop-catalog', near: ['mkt-exp-retro', 'work-finance-numeric'], intent: '폭이 좁은 제목으로 긴 상품명을 한 줄에 둔다. 숫자는 고정폭.'},
  {id: 'slab-display', label: '슬랩 디스플레이형', system: 'work-dev-product', near: ['doc-edu-friendly', 'work-dev-console', 'work-exp-brutalist'], intent: '넓은 슬랩 세리프 제목 80px, 본문과의 크기비 5.7.'},
  {id: 'financial-numeric', label: '금융 숫자형', system: 'work-finance-terminal', near: ['mobile-accessible', 'work-product-neutral', 'work-enterprise-formal'], intent: '세리프 제목 + 산세리프 14px 본문, 고정폭 숫자로 소수점을 세로 정렬.'},
  {id: 'rounded-soft', label: '둥근 부드러움형', system: 'mobile-app', near: [], intent: '모서리가 둥근 서체 한 가족. 본문 17px, 큰 터치 UI.'},
  {id: 'pinned-multilingual', label: '다국어 고정형', system: 'doc-handbook', webfonts: true, near: [], collapsesTo: ['mkt-brand', 'mkt-launch', 'mobile-feed', 'work-insight'], intent: '웹폰트 Pretendard GOV 한 파일이 한글·영문·숫자를 모두 그린다. 글꼴 경계가 없다.'},
]);
export const directionOf = id => DIRECTIONS.find(item => item.id === id);
export const directionBySystem = system => DIRECTIONS.find(item => item.system === system);

// 한글 웹폰트 시스템(Core v2-0022). 추천 후보에서 빠지는 opt-in 태그라 id를 지정할 때만 쓰인다.
// 측정 방향이 아니므로 구조축 차이 규칙과 위 9개 방향 수에 넣지 않고, 같은 말뭉치로 따로 보인다.
export const KOREAN_WEBFONT_SYSTEMS = Object.freeze([
  {id: 'plex-ledger', label: '플렉스 원장', system: 'work-plex-ledger', webfonts: true, intent: 'IBM Plex Sans KR 한 가족. 대시보드·표·폼, 고정폭 숫자. ₩와 −가 원본 글리프로 그려진다.'},
  {id: 'plex-guide', label: '플렉스 안내서', system: 'doc-plex-guide', webfonts: true, intent: 'IBM Plex Sans KR 한 가족으로 쓴 문서·교육용 안내서.'},
  {id: 'myeongjo-report', label: '명조 보고서', system: 'doc-myeongjo-report', webfonts: true, intent: '제목·본문은 Nanum Myeongjo, 숫자·표는 IBM Plex Sans KR. 나눔명조 원본에는 −(U+2212) 글리프가 없어 −는 시스템 서체가 그린다.'},
  {id: 'myeongjo-essay', label: '명조 에세이', system: 'doc-myeongjo-essay', webfonts: true, intent: '긴 글용. 제목·본문은 Nanum Myeongjo, 숫자는 IBM Plex Sans KR 비례폭. 나눔명조 원본에는 −(U+2212) 글리프가 없다.'},
]);
