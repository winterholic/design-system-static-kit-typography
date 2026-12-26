import {cp,mkdir,rm,readFile} from 'node:fs/promises';
import {join,resolve} from 'node:path';

const web=resolve(import.meta.dirname,'..'),site=resolve(web,'../../site'),out=join(web,'public');
const files=JSON.parse(await readFile(join(web,'migration-static-files.json'),'utf8'));
await rm(out,{recursive:true,force:true});await mkdir(out,{recursive:true});
for(const f of files){if(f.startsWith('/')||f.split('/').includes('..'))throw Error('Unsafe static input');const to=join(out,f);await mkdir(resolve(to,'..'),{recursive:true});await cp(join(site,f),to);}
// Font binaries are served by the digest-checked /fonts/[file] route. A public duplicate bypasses the route (including ?fail=1).
await cp(join(web,'assets/fonts'),join(out,'fonts'),{recursive:true,filter:src=>!src.endsWith('.woff2')});

