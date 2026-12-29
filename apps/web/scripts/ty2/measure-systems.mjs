// TY2-00/03/04 측정 도구. Core 공개 service 에서 41개 type-system 을 읽고, 실제 Chromium 에서 유효 서체와 폭·숫자·크기 지표를 잰다.
// 사용: node scripts/ty2/measure-systems.mjs <origin> <out.json>   (origin 은 /fonts 를 서빙하는 실행 중인 앱)
import * as core from '@winterholic/design-system-static-kit/service';
import {chromium} from '@playwright/test';
import {writeFileSync} from 'node:fs';

const [origin = 'http://127.0.0.1:3561', outFile = 'measure-systems.json'] = process.argv.slice(2);
const items = []; let cursor;
do { const r = core.listPlatformMaterials({kind: 'type-system', limit: 200, ...(cursor ? {cursor} : {})}); items.push(...r.value.items); cursor = r.value.nextCursor; } while (cursor);

const LATIN = 'Hamburgefonstiv', HANGUL = '다람쥐 헌 쳇바퀴에 타고파', DIGITS = '0123456789', MIXED = '₩1,234,567 −12.50% 2026-12-29';
const browser = await chromium.launch();
const ctx = await browser.newContext({viewport: {width: 1440, height: 900}});
const page = await ctx.newPage();
await page.goto(origin + '/robots.txt');
const cdp = await ctx.newCDPSession(page);
await cdp.send('DOM.enable'); await cdp.send('CSS.enable');
const version = await browser.version();

async function platformFonts(selector) {
  const {root} = await cdp.send('DOM.getDocument', {depth: 0});
  const {nodeId} = await cdp.send('DOM.querySelector', {nodeId: root.nodeId, selector});
  const r = await cdp.send('CSS.getPlatformFontsForNode', {nodeId});
  return r.fonts.map(f => `${f.familyName}${f.isCustomFont ? '[web]' : ''}:${f.glyphCount}`);
}

const results = [];
for (const it of items) {
  for (const webfonts of [false, true]) {
    const spec = core.getTypographySpecimen({id: it.id, ...(webfonts ? {webfonts: true} : {})}).value;
    if (webfonts && !spec.webfont.available) continue;
    // 상대 URL(/fonts)을 풀려면 앱 원점의 문서가 필요해서 robots.txt 를 연 뒤 내용을 바꿔 쓴다.
    await page.goto(origin + '/robots.txt');
    await page.evaluate(({css}) => { document.head.innerHTML = '<style>' + css + '</style>'; document.body.innerHTML = ''; document.documentElement.lang = 'ko'; }, {css: spec.webfont.css || ''});
    const measure = {};
    for (const roleKey of ['display-xl', 'display-md', 'heading-2', 'body-md', 'numeric', 'table-cell', 'code']) {
      const r = spec.roles[roleKey];
      const feature = roleKey === 'code' ? 'normal' : (spec.numerals === 'tabular' ? 'tabular-nums lining-nums' : 'proportional-nums lining-nums');
      const mk = (id, text, lang) => `<span id="${id}" lang="${lang}" style="position:absolute;white-space:nowrap;font-family:${r.fontFamily.replace(/"/g, "'")};font-weight:${r.weight};font-size:100px;font-variant-numeric:${feature}">${text}</span>`;
      await page.evaluate(html => { document.body.insertAdjacentHTML('beforeend', html); }, mk('l', LATIN, 'en') + mk('h', HANGUL, 'ko') + mk('d', DIGITS, 'en') + mk('m', MIXED, 'ko'));
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(webfonts ? 250 : 0);
      const m = await page.evaluate(async ({LATIN, HANGUL, DIGITS, fam, wgt}) => {
        await document.fonts.load(`${wgt} 100px ${fam}`, LATIN + HANGUL + DIGITS).catch(() => {});
        const w = id => document.getElementById(id).getBoundingClientRect().width;
        const ds = [...DIGITS].map(c => { const s = document.createElement('span'); s.style.cssText = document.getElementById('d').style.cssText; s.textContent = c; document.body.appendChild(s); const x = s.getBoundingClientRect().width; s.remove(); return x; });
        const c = document.createElement('canvas').getContext('2d'); c.font = `${wgt} 100px ${fam}`;
        const xh = c.measureText('x'), cap = c.measureText('H');
        const mean = ds.reduce((a, b) => a + b, 0) / ds.length;
        return {latinEmPerChar: +(w('l') / LATIN.length / 100).toFixed(4), hangulEmPerChar: +(w('h') / [...HANGUL].length / 100).toFixed(4), digitSpread: +((Math.max(...ds) - Math.min(...ds)) / mean).toFixed(4), digitEm: +(mean / 100).toFixed(4), xHeightEm: +(xh.actualBoundingBoxAscent / 100).toFixed(4), capHeightEm: +(cap.actualBoundingBoxAscent / 100).toFixed(4)};
      }, {LATIN, HANGUL, DIGITS, fam: r.fontFamily, wgt: r.weight});
      measure[roleKey] = {...m, latinFont: await platformFonts('#l'), hangulFont: await platformFonts('#h'), digitFont: await platformFonts('#d'), mixedFont: await platformFonts('#m')};
      await page.evaluate(() => { document.body.innerHTML = ''; });
    }
    results.push({id: it.id, webfonts, numerals: spec.numerals, density: spec.density, face: spec.facePairing.id, scale: spec.roleScale.id, measure,
      sizes: Object.fromEntries(Object.entries(spec.roles).map(([k, r]) => [k, {m: r.sizePx.mobile, d: r.sizePx.desktop, w: r.weight, lh: r.lineHeight, tr: r.trackingEm}]))});
    process.stderr.write(`${it.id} wf=${webfonts}\n`);
  }
}
writeFileSync(outFile, JSON.stringify({browser: 'Chromium ' + version, platform: process.platform, origin, results}, null, 1));
await browser.close();
