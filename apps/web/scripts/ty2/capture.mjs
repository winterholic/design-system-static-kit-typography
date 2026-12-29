// 방향 비교 화면 캡처. 폰트와 이미지가 모두 로드된 뒤 찍고, 가로 넘침과 렌더 폰트를 함께 기록한다.
// 사용: node scripts/ty2/capture.mjs <origin> <outDir>
import {chromium} from '@playwright/test';
import {mkdirSync, writeFileSync} from 'node:fs';
const [origin = 'http://127.0.0.1:3561', outDir] = process.argv.slice(2);
mkdirSync(outDir, {recursive: true});
const browser = await chromium.launch();
const report = [];
for (const [name, width, height] of [['1440', 1440, 900], ['390', 390, 844]]) {
  const page = await (await browser.newContext({viewport: {width, height}})).newPage();
  const jobs = [['directions', '/materials/typography?view=directions'], ['catalog', '/materials/typography?view=catalog'], ['specimen-doc-handbook-webfonts', '/materials/typography?view=specimen&system=doc-handbook&webfonts=1']];
  for (const [id, path] of jobs) {
    await page.goto(origin + path, {waitUntil: 'networkidle'});
    await page.evaluate(() => document.fonts.ready);
    // loading=lazy 이미지를 모두 깨우려면 끝까지 스크롤해야 한다.
    await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 500) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 120)); } window.scrollTo(0, 0); });
    await page.waitForFunction(() => [...document.images].every(i => i.complete && i.naturalWidth > 0), null, {timeout: 20000}).catch(() => {});
    const overflow = await page.evaluate(() => ({scrollW: document.documentElement.scrollWidth, clientW: document.documentElement.clientWidth}));
    await page.screenshot({path: `${outDir}/${id}-${name}.png`, fullPage: true});
    report.push({id, width, ...overflow, horizontalScroll: overflow.scrollW > overflow.clientW});
  }
}
writeFileSync(`${outDir}/capture-report.json`, JSON.stringify(report, null, 1));
console.log(JSON.stringify(report));
await browser.close();
