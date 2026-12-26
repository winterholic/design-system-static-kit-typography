import {ownerHref} from './owner-url.mjs';
const own="typography";
/** @param {string} raw @returns {string|null} */
export function routeOwner(raw){
 if(typeof raw!=='string'||!raw.startsWith('/')||raw.startsWith('//')||raw.includes('\\'))return null;
 let u;try{u=new URL(raw,'https://local.invalid');}catch{return null;}
 if(u.origin!=='https://local.invalid')return null;
 const p=u.pathname,q=u.searchParams;
 if(p==='/'||p==='/platform/render'||p==='/api/version'||p.startsWith('/fonts/'))return own;
 if(p==='/materials/typography')return 'typography';
 if(p==='/materials/color'||p==='/materials/palettes'||p.startsWith('/materials/palettes/'))return 'color';
 if(p==='/materials'||p==='/materials/styles'||p==='/materials/foundations'||p.startsWith('/materials/foundations/'))return 'foundations';
 if(['/studio/layouts','/studio/page-compose','/studio/layout-parts','/studio/layout-primitives'].includes(p))return 'layout';
 if(p==='/studio/charts')return 'data-viz';
 if(p==='/studio/foundations')return 'foundations';
 if(p==='/studio'||p.startsWith('/studio/'))return 'studio';
 if(p==='/explore/combos'||p.startsWith('/dev/')||p.startsWith('/test-lab'))return 'qa';
 if(p==='/explore'||p.startsWith('/explore/'))return p==='/explore/materials'&&q.get('compare')==='chart'?'data-viz':'explore';
 if(p==='/docs'||p.startsWith('/docs/'))return 'developer';
 if(p==='/components'||p.startsWith('/components/')){
  let id='';try{id=decodeURIComponent(p.split('/')[2]??'');}catch{return null;}
  if(id&&id!=='purpose'){
   if(id.startsWith('chart-preset:'))return 'data-viz';
   if(/^(layout|layout-primitive|layout-component):/.test(id)||new Set(['component:stack','component:responsive-grid','component:container','component:center','component:sticky-region','component:scroll-area','component:resizable-panel']).has(id))return 'layout';
   return 'components';
  }
  if(!id){
   if(q.get('category')==='charts'||q.get('kind')==='chart-preset')return 'data-viz';
   if(q.get('category')==='layouts'||['layout','layout-primitive','layout-component'].includes(q.get('kind')??''))return 'layout';
  }
  return 'components';
 }
 return null;
}
/** @param {string} raw @param {Record<string,string|undefined>} origins */
export function appHref(raw,origins={}){
 if(typeof raw==='string'&&raw.startsWith('#'))return raw;
 const owner=routeOwner(raw);
 if(!owner)return null;
 return owner===own?raw:ownerHref(origins[owner],raw);
}
export const appOwner=own;
