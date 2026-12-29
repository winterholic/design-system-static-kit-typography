// 측정 결과(measure-systems.mjs 출력)에서 방향 구분용 구조 지표를 만든다. 서체 이름이 아니라 측정값(유효 서체·폭·크기비·숫자·한글 목소리)을 쓴다.
// 사용: node scripts/ty2/direction-features.mjs measure.json out.json
import {readFileSync, writeFileSync} from 'node:fs';
const [inFile, outFile] = process.argv.slice(2);
const data = JSON.parse(readFileSync(inFile, 'utf8'));
const name = a => a[0].split(':')[0];
const hangulVoiceOf = fonts => { const n = fonts.map(x => x.split(':')[0]); return n.some(x => /Pretendard/.test(x)) ? 'pinned-pretendard' : n.some(x => /AppleMyungjo|Noto Serif KR/.test(x)) ? 'myungjo' : n.some(x => /Hiragino Maru/.test(x)) ? 'round' : 'gothic'; };
const SERIF = /^(Palatino|Iowan Old Style|Didot|Baskerville|Times New Roman|Charter|Georgia|AppleMyungjo|Noto Serif KR)/;
const classOf = (font, emW) => {
  if (SERIF.test(font)) return /^Didot|^Baskerville/.test(font) ? 'high-contrast-serif' : 'text-serif';
  if (/^Rockwell/.test(font)) return 'slab';
  if (/Maru/.test(font)) return 'rounded';
  if (/^(Futura|Avenir Next)/.test(font) && !/Condensed/.test(font)) return 'geometric';
  if (/Condensed/.test(font) || emW < 0.5) return 'condensed';
  if (/^Seravek|Avenir/.test(font)) return 'humanist';
  return 'neutral';
};
const build = r => {
  const m = r.measure, s = r.sizes, h = m['display-md'], b = m['body-md'];
  const head = name(h.latinFont), body = name(b.latinFont);
  const ratio = s['display-xl'].d / s['body-md'].d;
  const hFonts = h.hangulFont.map(x => x.split(':')[0]), headLatinFirst = hFonts[0];
  return {id: r.id.slice(12), head, body, headClass: classOf(head, h.latinEmPerChar), bodyClass: SERIF.test(body) ? 'serif' : 'sans',
    hangulHead: hangulVoiceOf(h.hangulFont), hangulBody: hangulVoiceOf(b.hangulFont), headEmW: h.latinEmPerChar, widthBucket: h.latinEmPerChar < 0.5 ? 'condensed' : h.latinEmPerChar > 0.58 ? 'wide' : 'normal',
    numerals: r.numerals, digitSpread: m.numeric.digitSpread, ratio: +ratio.toFixed(2), ratioBucket: ratio < 3 ? 'compact' : ratio > 4.5 ? 'dramatic' : 'mid', bodyPx: s['body-md'].d, bodyLh: s['body-md'].lh,
    readBucket: s['body-md'].d >= 17 ? 'reading' : 'ui', headWeight: s['display-xl'].w, weightBucket: s['display-xl'].w <= 500 ? 'light' : s['display-xl'].w <= 600 ? 'semi' : 'bold',
    scriptSplit: !(hFonts.length === 1)};
};
const rows = data.results.filter(r => !r.webfonts).map(build), wfRows = data.results.filter(r => r.webfonts).map(build);
writeFileSync(outFile, JSON.stringify({browser: data.browser, rows, wfRows}, null, 1));
console.log(rows.length);
