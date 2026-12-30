import type {CSSProperties} from 'react';
import {Thumb} from '@/features/explore/Thumb';
import {renderSrc} from '@/features/platform/render-url';
import {probeDesign, typographyControls, typographySpecimen} from '@/features/platform/platform.server';
import {SCENARIOS, typeDomainContext} from '@/features/platform/type-scenarios.mjs';
import {OwnerLink as Link} from '@/lib/OwnerLinks';
import {typeCatalogHref} from '@/features/platform/type-catalog-state.mjs';
import {DIRECTIONS, KOREAN_WEBFONT_SYSTEMS} from './directions.mjs';
import evidence from './direction-evidence.json';
import styles from './directions.module.css';

// 모든 방향에 같은 말뭉치를 넣는다(Core GOLD-QUALITY-CASEBOOK G08/G09 문구). 역할 스타일은 Core 사양서의 값 그대로다.
const CORPUS = {
  titleKo: '아름다운 디자인은 목적에서 시작된다', titleEn: 'Architecture & everyday rituals',
  body: '사용자 환경설정 및 접근성 관련 세부 옵션을 한곳에서 바꿉니다. Reading speed depends on measure, rhythm and the face you pick.',
  numeric: '₩1,234,567 / −12.50% / 2026-12-29 09:30',
  rows: [['매출 Revenue', '1,111,111.00', '+4.6%'], ['비용 Cost', '8,888,888.50', '−12.3%'], ['순이익 Net', '10,000,000.00', '+0.8%'], ['미수금 AR', '1,000.00', '0.0%']],
};
const NUMS = {tabular: 'tabular-nums lining-nums', proportional: 'proportional-nums lining-nums'} as const;
const roleStyle = (role: any): CSSProperties => ({fontFamily: role?.fontFamily, fontSize: role?.size, fontWeight: role?.weight, lineHeight: role?.lineHeight, letterSpacing: `${role?.trackingEm ?? 0}em`});
// 표를 못 받는 시스템은 Core 가 받는 첫 페이지 시나리오로 대신 컴파일한다. 이때 콘텐츠는 시나리오 것이라 위 말뭉치와 같지 않다(화면에 밝힌다).
function pageFallback(systemId: string) {
  const domainContext = typeDomainContext(systemId);
  for (const scenario of [SCENARIOS.saas, SCENARIOS.editorial, SCENARIOS.commerce, SCENARIOS.erp]) {
    const request = {purpose: scenario.purpose, ...(domainContext ? {domainContext} : {}), content: scenario.content, typeSystem: systemId, mode: 'light', candidates: 1};
    if (probeDesign(request as any).ok) return {scenario, request};
  }
  return null;
}
const repOf = (id: string) => (evidence.reps as any[]).find(rep => rep.id === id);

const fmtMb = (bytes: number) => `${(bytes / 1048576).toFixed(2)}MB`;
// 다중 파일 서체는 굵기마다 파일이 하나라 쓰는 굵기만 받는다. 전체 크기는 Core 레코드의 files.bytes 합이다.
const fontSummary = (spec: any) => (spec.webfont?.families ?? []).map((f: any) => f.files?.length
  ? `${f.family} ${f.files.length}굵기, 모두 ${fmtMb(f.files.reduce((n: number, x: any) => n + x.bytes, 0))} 중 화면에 쓰이는 굵기만`
  : f.family === 'Pretendard GOV' ? `${f.family}, 약 1.75MB` : f.family).join(' + ');

/** 카드 하나. 방향(측정값 있음)과 한글 웹폰트 시스템(측정값 없음)이 같은 말뭉치·같은 Core 컴파일 영역을 쓴다. */
function DirectionCard({direction, webfonts, rawQuery, optIn = false}: {direction: any; webfonts: boolean; rawQuery: string; optIn?: boolean}) {
  const spec = typographySpecimen(`type-system:${direction.system}`, direction.webfonts && webfonts ? {webfonts: true} : {});
  if (!spec) return <li key={direction.id} className={styles.card}><p role="status" className="note">Core가 {direction.system} 사양서를 주지 않았습니다.</p></li>;
  const rep = repOf(direction.id);
  const numerals = NUMS[spec.numerals as keyof typeof NUMS] ?? NUMS.proportional;
  const table = typographyControls(`type-system:${direction.system}`, spec.contexts).find(control => control.key === 'table');
  const fallback = table?.request ? null : pageFallback(`type-system:${direction.system}`);
  return <li key={direction.id} className={styles.card} {...(optIn ? {'data-korean-webfont': direction.id} : {'data-direction': direction.id})} data-system={direction.system}>
    {spec.webfont.css ? <style>{spec.webfont.css}</style> : null}
    <header>
      <h3>{direction.label}</h3>
      <p className={styles.intent}>{direction.intent}</p>
      <p className={styles.meta}>Core 시스템 <code>{direction.system}</code>{direction.webfonts && webfonts ? ' · 웹폰트 켬' : ' · 시스템 서체'}</p>
      {direction.webfonts ? (webfonts
        ? <p className={styles.meta}><Link className={styles.link} href={typeCatalogHref(rawQuery, {webfonts: ''})}>웹폰트 끄기</Link></p>
        : <p className={styles.meta} data-testid="direction-webfont-off">지금은 시스템 서체입니다. 이 {optIn ? '시스템' : '방향'}의 실제 모습은 웹폰트({fontSummary(spec)})를 받아야 보입니다. <Link className={styles.link} href={typeCatalogHref(rawQuery, {webfonts: '1'})}>웹폰트 켜서 보기</Link></p>) : null}
    </header>
    <div className={styles.specimen} data-testid="direction-specimen">
      <p className={styles.title} style={roleStyle(spec.roles['heading-1'])} lang="ko">{CORPUS.titleKo}</p>
      <p className={styles.title} style={roleStyle(spec.roles['heading-1'])} lang="en">{CORPUS.titleEn}</p>
      <p style={roleStyle(spec.roles['body-md'])} lang="ko">{CORPUS.body}</p>
      <p style={{...roleStyle(spec.roles.numeric), fontVariantNumeric: numerals}}>{CORPUS.numeric}</p>
      <div className={styles.tableWrap} tabIndex={0} role="region" aria-label={`${direction.label} 숫자 표`}><table style={{...roleStyle(spec.roles['table-cell']), fontVariantNumeric: numerals}} data-testid="direction-table">
        <thead><tr><th scope="col" style={roleStyle(spec.roles['table-header'])}>항목</th><th scope="col" style={roleStyle(spec.roles['table-header'])}>금액(₩)</th><th scope="col" style={roleStyle(spec.roles['table-header'])}>증감</th></tr></thead>
        <tbody>{CORPUS.rows.map(([name, amount, delta]) => <tr key={name}><th scope="row">{name}</th><td>{amount}</td><td>{delta}</td></tr>)}</tbody>
      </table></div>
    </div>
    {rep && direction.webfonts && !webfonts ? <p className={styles.meta}>아래 측정값은 웹폰트를 켠 상태의 값입니다.</p> : null}
    {rep ? <dl className={styles.facts} data-testid="direction-facts">
      <div><dt>제목 서체(유효)</dt><dd>{rep.headFont}</dd></div>
      <div><dt>본문 서체(유효)</dt><dd>{rep.bodyFont}</dd></div>
      <div><dt>제목 폭</dt><dd>{rep.headEmW} em/자 · {rep.widthBucket}</dd></div>
      <div><dt>디스플레이 : 본문</dt><dd>{rep.ratio} : 1 · 본문 {rep.bodyPx}px / {rep.bodyLh}</dd></div>
      <div><dt>숫자</dt><dd>{rep.numerals === 'tabular' ? '고정폭' : '비례폭'} (자릿수 폭 편차 {rep.digitSpread})</dd></div>
      <div><dt>한글 목소리</dt><dd>제목 {rep.hangulHead} · 본문 {rep.hangulBody}{rep.scriptSplit ? ' · 글꼴 경계 있음' : ' · 글꼴 경계 없음'}</dd></div>
    </dl> : null}
    <div className={styles.core}>
      <h4>Core 컴파일: 표 ({table?.context ? `${table.context} 맥락` : '맥락 없음'})</h4>
      {table?.request
        ? <Thumb src={renderSrc(table.request, {kind: 'components'})} preview={{kind: 'components', request: table.request}} title={`${direction.label} Core 표 컴파일 결과`} width={1280} height={360} />
        : <>
          <p role="status" className="note" data-testid="direction-core-unavailable">Core가 이 시스템으로 표를 조립하지 않습니다. {table?.reason}</p>
          {fallback ? <>
            <p className={styles.meta} data-testid="direction-page-fallback">대신 Core가 받는 페이지 시나리오 ({fallback.scenario.label})의 컴파일 결과입니다. 콘텐츠가 위 말뭉치와 다릅니다.</p>
            <Thumb src={renderSrc(fallback.request as any)} preview={{kind: 'assemble', request: fallback.request}} title={`${direction.label} Core 페이지 컴파일 결과`} width={1280} height={800} />
          </> : null}
        </>}
    </div>
  </li>;
}

/** 웹폰트 방향은 파일이 1.75MB 라 목록에서 자동으로 받지 않는다. `webfonts=1` 일 때만 켠다(PF2-10). */
export function TypeDirections({webfonts = false, rawQuery = ''}: {webfonts?: boolean; rawQuery?: string}) {
  return <section aria-labelledby="directions-title" data-testid="type-directions">
    <h2 className="section-title" id="directions-title">타입 방향 {DIRECTIONS.length}개: 같은 문장을 나란히</h2>
    <p className="prose">방향은 Core의 서체 시스템 중 구조가 다른 것을 고른 것입니다. 서체 이름이 아니라 실제 브라우저에서 잰 폭, 숫자, 크기비, 한글 목소리의 차이로 구분했고, 두 방향은 구조축 열 개 중 3개 이상이 다릅니다. 아래 측정값은 {evidence.browser}, macOS 시스템 서체 기준이며 다른 OS 값이 아닙니다.</p>
    <ul className={styles.grid} data-testid="type-direction-grid">
      {DIRECTIONS.map((direction: any) => <DirectionCard key={direction.id} direction={direction} webfonts={webfonts} rawQuery={rawQuery} />)}
    </ul>
    <h2 className="section-title" id="korean-webfonts-title">한글 웹폰트 시스템 {KOREAN_WEBFONT_SYSTEMS.length}개 (옵트인)</h2>
    <p className="prose">IBM Plex Sans KR과 Nanum Myeongjo를 쓰는 Core 시스템입니다. 추천 후보에는 나오지 않고 id를 지정할 때만 쓰이며, 구조 측정을 거친 방향이 아니라서 측정값은 없습니다. 서체 파일은 서브셋 없이 원본 글리프 그대로이고, 웹폰트를 켜기 전에는 한 바이트도 받지 않습니다.</p>
    <ul className={styles.grid} data-testid="type-korean-webfont-grid">
      {KOREAN_WEBFONT_SYSTEMS.map((direction: any) => <DirectionCard key={direction.id} direction={direction} webfonts={webfonts} rawQuery={rawQuery} optIn />)}
    </ul>
  </section>;
}
