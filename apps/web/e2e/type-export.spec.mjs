import {expect,test} from '@playwright/test';
import {readFile} from 'node:fs/promises';
import {getTypographySpecimen,getTypePresets} from '@winterholic/design-system-static-kit/service';
import {specimenSource,presetSource,toCss,toJsonTokens,toDtcg} from '../lib/type-export.mjs';

const ID='doc-essay';
const url=`/materials/typography?system=${ID}&view=specimen`;

test('export panel shows, copies and downloads the same CSS, JSON and DTCG that Core produces',async({page,context,browserName})=>{
 test.setTimeout(90_000);
 await context.grantPermissions(['clipboard-read','clipboard-write']).catch(()=>{});
 await page.goto(url);
 const specimen=getTypographySpecimen({id:'type-system:'+ID,webfonts:true}).value;
 const source=specimenSource(specimen);
 const output=page.getByTestId('type-export-output');
 await expect(output).toHaveAttribute('data-format','css');
 expect(await output.textContent()).toBe(toCss(source));
 expect(await output.textContent()).toContain('@font-face');
 expect(await output.textContent()).toContain('OFL-1.1');
 const copy=page.getByTestId('type-export-copy');
 await copy.click();
 await expect(page.getByRole('status').filter({hasText:'복사됨'})).toBeVisible();
 expect(await page.evaluate(()=>navigator.clipboard.readText())).toBe(toCss(source));
 const download=page.waitForEvent('download');
 await page.getByTestId('type-export-download').click();
 const file=await download;
 expect(file.suggestedFilename()).toBe('doc-essay-type.css');
 expect(await readFile(await file.path(),'utf8')).toBe(toCss(source));
 await page.getByRole('button',{name:'JSON 토큰'}).click();
 expect(JSON.parse(await output.textContent())).toEqual(JSON.parse(JSON.stringify(toJsonTokens(source))));
 expect(JSON.parse(await output.textContent()).roles).toEqual(specimen.roles);
 await page.getByRole('button',{name:'DTCG JSON'}).click();
 expect(JSON.parse(await output.textContent())).toEqual(JSON.parse(JSON.stringify(toDtcg(source))));
 await page.getByTestId('type-export-webfonts').uncheck();
 const off=specimenSource(getTypographySpecimen({id:'type-system:'+ID}).value);
 expect(JSON.parse(await output.textContent())).toEqual(JSON.parse(JSON.stringify(toDtcg(off))));
 await page.getByRole('button',{name:'CSS 변수'}).click();
 expect(await output.textContent()).not.toContain('@font-face');
 const preset=getTypePresets({}).value.presets[0];
 await page.getByTestId('type-export-source').selectOption({label:`${preset.label} (기본 프리셋)`});
 expect(await output.textContent()).toBe(toCss(presetSource(preset)));
});

test('unconfigured sibling apps collapse into one muted note instead of repeating a placeholder',async({page})=>{
 await page.goto('/materials/typography');
 await expect(page.getByText('연결 미설정')).toHaveCount(0);
 const nav=page.getByTestId('library-nav');
 await expect(nav.locator('[data-handoff-unavailable]')).toHaveCount(1);
 expect(await nav.locator('a').count()).toBeLessThanOrEqual(2);
});
