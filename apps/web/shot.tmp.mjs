import {chromium} from '@playwright/test';
const [url, out, w='1440', full='1'] = process.argv.slice(2);
const b = await chromium.launch(); const p = await b.newPage({viewport:{width:+w,height:900}});
const errs=[]; p.on('pageerror',e=>errs.push(String(e)));
await p.goto(url,{waitUntil:'networkidle'}); await p.waitForTimeout(500);
await p.screenshot({path: out, fullPage: full==='1'});
console.log(JSON.stringify({h: await p.evaluate(()=>document.body.scrollHeight), errs}));
await b.close();
