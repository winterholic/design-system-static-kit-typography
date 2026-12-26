// Owner origin comes only from deploy configuration, never URL/user input.
// Until the target app is configured, leave the transfer unavailable instead
// of pointing a standalone Color Lab at an unowned relative route.
export function ownerHref(origin,path){
 if(typeof origin!=='string'||!origin.trim()||typeof path!=='string'||!path.startsWith('/')||path.startsWith('//'))return null;
 try{
  const u=new URL(origin.trim()),loopback=['localhost','127.0.0.1','[::1]'].includes(u.hostname);
  if((u.protocol!=='https:'&&!(loopback&&u.protocol==='http:'))||u.username||u.password||u.pathname!=='/'||u.search||u.hash)return null;
  const result=new URL(path,u.origin);
  return result.origin===u.origin?result.href:null;
 }catch{return null;}
}
