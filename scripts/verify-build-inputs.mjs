import {readFileSync,lstatSync,realpathSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {resolve,sep} from 'node:path';
const root=realpathSync(resolve(import.meta.dirname,'..'));
const read=p=>JSON.parse(readFileSync(resolve(root,p),'utf8'));
const receipt=read('MIGRATION-RECEIPT.json'),requirements=read('ARTIFACT-REQUIREMENTS.json');
function bytes(path){
 if(typeof path!=='string'||path.startsWith('/')||path.split('/').some(s=>!s||s==='.'||s==='..'))throw Error('Unsafe path: '+path);
 const p=resolve(root,path),real=realpathSync(p),stat=lstatSync(p);
 if(!real.startsWith(root+sep)||!stat.isFile()||stat.isSymbolicLink())throw Error('Nonregular build input: '+path);
 return readFileSync(p);
}
const sha256=b=>createHash('sha256').update(b).digest('hex');
const gitBlob=b=>createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');
if(sha256(bytes('vendor/core.tgz'))!==receipt.coreSha256)throw Error('Core tarball digest mismatch');
for(const f of requirements.preparedArtifactFiles){const b=bytes(f.path);if(b.length!==f.size||sha256(b)!==f.sha256)throw Error('Prepared artifact mismatch: '+f.path);}
for(const f of requirements.additionalInputs){const b=bytes(f.path);if(b.length!==f.size||gitBlob(b)!==f.sha)throw Error('Pinned source input mismatch: '+f.path);}
console.log(JSON.stringify({coreSha256:receipt.coreSha256,prepared:requirements.preparedArtifactFiles.length,additional:requirements.additionalInputs.length,verified:true}));
