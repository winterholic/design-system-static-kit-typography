export const SITE_NAME = "Static Kit Typography Lab";
export const GITHUB_URL = 'https://github.com/winterholic/design-system-static-kit';
export type NavItem = {href:string;label:string;secondary?:boolean;aliases?:readonly string[]};
export const NAV_ITEMS:readonly NavItem[] = [{"href": "/materials/typography", "label": "서체 시스템"}];
export function isActive(pathname:string,href:string){return pathname===href||pathname.startsWith(href+'/');}
export function isNavActive(pathname:string,item:NavItem){return item.href==='/materials'?pathname===item.href:isActive(pathname,item.href)||(item.aliases??[]).some(href=>isActive(pathname,href));}
