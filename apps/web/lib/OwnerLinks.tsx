import 'server-only';
import Link from 'next/link';
import type {ComponentProps} from 'react';
import {ButtonLink} from '@/ui';
import {appHref} from './app-route.mjs';
const origins={
 color:process.env.STATIC_KIT_COLOR_ORIGIN,typography:process.env.STATIC_KIT_TYPOGRAPHY_ORIGIN,
 foundations:process.env.STATIC_KIT_FOUNDATIONS_ORIGIN,components:process.env.STATIC_KIT_COMPONENTS_ORIGIN,
 'data-viz':process.env.STATIC_KIT_DATA_VIZ_ORIGIN,layout:process.env.STATIC_KIT_LAYOUT_ORIGIN,
 studio:process.env.STATIC_KIT_STUDIO_ORIGIN,explore:process.env.STATIC_KIT_EXPLORE_ORIGIN,
 developer:process.env.STATIC_KIT_DEVELOPER_ORIGIN,qa:process.env.STATIC_KIT_QA_ORIGIN,
};
/** 형제 앱 origin이 설정되어 있거나 자기 앱 경로면 true. 설정이 없으면 링크 대신 숨기거나 한 줄 안내로 접는다. */
export function ownerAvailable(href:string){return appHref(href,origins)!==null;}
const UNAVAILABLE_TITLE='연결할 작업 공간이 아직 설정되지 않았습니다.';
export function OwnerLink({href,children,className,...props}:Omit<ComponentProps<typeof Link>,'href'>&{href:string}){
 const target=appHref(href,origins);
 return target?<Link href={target} {...props} className={className} {...(target.startsWith('http')?{prefetch:false}:{})}>{children}</Link>:<span className={className} aria-disabled="true" data-handoff-unavailable title={UNAVAILABLE_TITLE}>{children}</span>;
}
export function OwnerButtonLink({href,children,...rest}:ComponentProps<typeof ButtonLink>){
 const target=appHref(href,origins);
 return target?<ButtonLink {...rest} href={target} external={target.startsWith('http')||rest.external}>{children}</ButtonLink>:<span aria-disabled="true" data-handoff-unavailable title={UNAVAILABLE_TITLE}>{children}</span>;
}
