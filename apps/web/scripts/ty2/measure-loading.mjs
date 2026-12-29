// TY2-04 측정: 폰트 요청·바이트, FOUT/FOIT 대응, 한영숫자 혼합 경계, 200%·400% 확대, 텍스트 간격 덮어쓰기.
// 사용: node scripts/ty2/measure-loading.mjs <origin> <out.json>
import {chromium} from '@playwright/test';
import {writeFileSync} from 'node:fs';
const [origin = 'http://127.0.0.1:3561', outFile = 'loading.json'] = process.argv.slice(2);
const browser = await chromium.launch();
const out = {browser: 'Chromium ' + browser.version(), platform: process.platform, origin};

async function session(viewport = {width: 1440, height: 900}, dsf = 1) {
  const ctx = await browser.newContext({viewport, deviceScaleFactor: dsf});
  const page = await ctx.newPage();
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('DOM.enable'); await cdp.send('CSS.enable'); await cdp.send('Network.enable');
  return {ctx, page, cdp};
}
async function fontsOf(cdp, selector) {
  const {root} = await cdp.send('DOM.getDocument', {depth: 0});
  const {nodeId} = await cdp.send('DOM.querySelector', {nodeId: root.nodeId, selector});
  if (!nodeId) return null;
  return (await cdp.send('CSS.getPlatformFontsForNode', {nodeId})).fonts.map(f => `${f.familyName}${f.isCustomFont ? '[web]' : ''}:${f.glyphCount}`);
}
const fontReqs = (log) => log.filter(r => /\/fonts\//.test(r.url));

// 1) 요청 수와 바이트: 카탈로그(웹폰트 없음) vs 상세(시스템 서체) vs 상세(웹폰트 켬)
out.requests = {};
for (const [id, path] of [['catalog', '/materials/typography?view=catalog'], ['directions', '/materials/typography?view=directions'], ['specimen-off', '/materials/typography?view=specimen&system=doc-handbook'], ['specimen-on-pretendard', '/materials/typography?view=specimen&system=doc-handbook&webfonts=1'], ['specimen-on-notoserif', '/materials/typography?view=specimen&system=doc-essay&webfonts=1']]) {
  const {ctx, page, cdp} = await session();
  const log = [];
  cdp.on('Network.loadingFinished', e => { const r = log.find(x => x.requestId === e.requestId); if (r) r.encoded = e.encodedDataLength; });
  cdp.on('Network.responseReceived', e => log.push({requestId: e.requestId, url: e.response.url, status: e.response.status, type: e.type, mime: e.response.mimeType, cache: e.response.headers['cache-control'] || e.response.headers['Cache-Control'] || ''}));
  await page.goto(origin + path, {waitUntil: 'networkidle'});
  await page.evaluate(() => document.fonts.ready);
  const faces = await page.evaluate(() => [...document.fonts].map(f => ({family: f.family, status: f.status, display: f.display, unicodeRange: f.unicodeRange})));
  const fr = fontReqs(log);
  out.requests[id] = {total: log.length, fontRequests: fr.length, fontBytes: fr.reduce((a, r) => a + (r.encoded || 0), 0), fonts: fr.map(r => ({url: r.url.replace(origin, ''), status: r.status, bytes: r.encoded, cache: r.cache})), faces,
    heading: await fontsOf(cdp, 'h1,h2'), };
  await ctx.close();
}

// 2) FOUT/FOIT: 폰트 응답을 2.5초 지연시키고, 지연 중 제목이 어떤 서체로 그려지는지와 swap 이후를 기록
{
  const {ctx, page, cdp} = await session();
  await page.route('**/fonts/**', async route => { await new Promise(r => setTimeout(r, 2500)); await route.continue(); });
  await page.goto(origin + '/materials/typography?view=specimen&system=doc-handbook&webfonts=1', {waitUntil: 'commit'});
  await page.waitForSelector('[data-testid="type-specimen"]');
  await page.waitForTimeout(600);
  const during = {fonts: await fontsOf(cdp, '[data-role="body-md"] p'), status: await page.evaluate(() => [...document.fonts].map(f => f.status)), visible: await page.evaluate(() => { const p = document.querySelector('[data-role="body-md"] p'); const cs = getComputedStyle(p); return {visibility: cs.visibility, opacity: cs.opacity, color: cs.color, text: p.textContent.slice(0, 20)}; })};
  await page.waitForTimeout(3500);
  const after = {fonts: await fontsOf(cdp, '[data-role="body-md"] p'), status: await page.evaluate(() => [...document.fonts].map(f => f.status))};
  out.fout = {delayMs: 2500, sampleAtMs: 600, during, after, display: 'swap'};
  await ctx.close();
}
// 3) 폰트 실패(?fail=1): 모든 /fonts 요청을 404 로 바꿔 대체 글꼴로 남는지
{
  const {ctx, page, cdp} = await session();
  await page.route('**/fonts/**', route => route.continue({url: route.request().url().split('?')[0] + '?fail=1'}));
  await page.goto(origin + '/materials/typography?view=specimen&system=doc-handbook&webfonts=1', {waitUntil: 'networkidle'});
  out.fontFailure = {fonts: await fontsOf(cdp, '[data-role="body-md"] p'), status: await page.evaluate(() => [...document.fonts].map(f => f.status)), textVisible: await page.evaluate(() => getComputedStyle(document.querySelector('[data-role="body-md"] p')).visibility)};
  await ctx.close();
}
// 4) 한영숫자 혼합 경계: 웹폰트 켠 상세에서 혼합 문장의 서체 조각
{
  const {ctx, page, cdp} = await session();
  out.mixedBoundary = {};
  for (const [system, wf] of [['doc-handbook', 1], ['doc-handbook', 0], ['doc-essay', 1], ['doc-essay', 0], ['mkt-atelier', 0], ['work-console', 0]]) {
    await page.goto(`${origin}/materials/typography?view=specimen&system=${system}${wf ? '&webfonts=1' : ''}`, {waitUntil: 'networkidle'});
    await page.evaluate(() => document.fonts.ready);
    await page.evaluate(() => { const p = document.querySelector('[data-role="body-md"] p'); const m = document.createElement('p'); m.id = 'mix'; m.lang = 'ko'; m.style.cssText = p.getAttribute('style'); m.textContent = '다람쥐 Hamburgefonstiv 2026년 ₩1,234,567 −12.50% 한글English123'; p.after(m); const c = document.createElement('p'); c.id = 'code'; c.style.cssText = document.querySelector('[data-testid="type-code"] code').getAttribute('style'); c.textContent = '₩1,234 −12.50% 한글 const a = 1;'; p.after(c); });
    await page.waitForTimeout(300);
    out.mixedBoundary[`${system}${wf ? '+webfont' : ''}`] = {mixed: await fontsOf(cdp, '#mix'), code: await fontsOf(cdp, '#code')};
  }
  await ctx.close();
}
// 5) 확대: 200% = 720 CSS px, 400% = 320 CSS px 에서 가로 넘침·잘림, 텍스트 간격 덮어쓰기(WCAG 1.4.12)
const SPACING = '*{line-height:1.5 !important;letter-spacing:.12em !important;word-spacing:.16em !important} p{margin-bottom:2em !important}';
out.zoom = {};
for (const [label, w] of [['100%', 1440], ['200%', 720], ['400%', 320]]) for (const [view, path] of [['directions', '/materials/typography?view=directions'], ['specimen', '/materials/typography?view=specimen&system=work-console'], ['catalog', '/materials/typography?view=catalog']]) for (const spacing of [false, true]) {
  const {ctx, page} = await session({width: w, height: 900}, 1440 / w);
  await page.goto(origin + path, {waitUntil: 'networkidle'});
  if (spacing) await page.addStyleTag({content: SPACING});
  await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 60)); } });
  const r = await page.evaluate(() => {
    const de = document.documentElement;
    const clipped = [];
    for (const el of document.querySelectorAll('body *')) {
      const cs = getComputedStyle(el);
      if (!el.childNodes.length || ![...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) continue;
      const hiddenX = cs.overflowX !== 'visible' && el.scrollWidth > el.clientWidth + 1 && cs.overflowX !== 'auto' && cs.overflowX !== 'scroll';
      const hiddenY = cs.overflowY !== 'visible' && el.scrollHeight > el.clientHeight + 1 && cs.overflowY !== 'auto' && cs.overflowY !== 'scroll';
      if (hiddenX || hiddenY) clipped.push(`${el.tagName.toLowerCase()}.${String(el.className).slice(0, 30)}: ${el.textContent.trim().slice(0, 24)}`);
    }
    const wide = [...document.querySelectorAll('body *')].filter(e => e.getBoundingClientRect().right > de.clientWidth + 1 && !e.closest('[style*="overflow"]') ).length;
    return {scrollW: de.scrollWidth, clientW: de.clientWidth, horizontalScroll: de.scrollWidth > de.clientWidth + 1, clippedText: clipped.slice(0, 6), clippedCount: clipped.length, elementsPastRight: wide};
  });
  out.zoom[`${view}@${label}${spacing ? '+spacing' : ''}`] = r;
  await ctx.close();
}
writeFileSync(outFile, JSON.stringify(out, null, 1));
await browser.close();
console.log('done');
