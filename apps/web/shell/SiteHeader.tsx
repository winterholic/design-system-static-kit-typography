'use client';

import Link from 'next/link';
import {usePathname} from 'next/navigation';
import {useCallback, useEffect, useRef, useState} from 'react';
import {NAV_ITEMS, isNavActive} from '@/lib/nav';
import styles from './SiteHeader.module.css';

// 720px 미만에서는 메뉴 버튼 뒤에 접는다. CSS 중단점(720px)과 같은 값을 쓴다.
const CURRENT_APP = 'typography' as const;

// Shared workspace directory. The public Foundations hostname is singular.
// Cross-app links are explicitly production destinations; the current app stays local.
const WORKSPACE_APPS = [["hub","Hub","전체 앱","hub","/"],["color","Color","색상","color","/materials/palettes"],["typography","Typography","서체","typography","/materials/typography"],["foundations","Foundations","기초 재료","foundation","/materials"],["components","Components","컴포넌트","components","/components"],["data-viz","Data Viz","차트","data-viz","/studio/charts"],["layout","Layout","레이아웃","layout","/studio/layouts"],["studio","Studio","제작","studio","/studio"],["explore","Explore","디자인 탐색","explore","/explore"],["developer","Developer","개발 문서","developer","/docs"]] as const;
const workspaceHref = (app: typeof WORKSPACE_APPS[number]) => app[0] === CURRENT_APP ? app[4] : `https://design-system-static-kit-${app[3]}.vercel.app${app[4]}`;
const workspaceCurrent = WORKSPACE_APPS.find(app => app[0] === CURRENT_APP)!;

const DESKTOP_QUERY = '(min-width: 720px)';

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const workspaceRef = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    if (workspaceRef.current) workspaceRef.current.open = false;
  }, [pathname]);
  useEffect(() => {
    const closeOnPointer = (e: PointerEvent) => {
      if (!workspaceRef.current?.contains(e.target as Node) && workspaceRef.current) workspaceRef.current.open = false;
    };
    const closeOnEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && workspaceRef.current?.open) {
        workspaceRef.current.open = false;
        workspaceRef.current.querySelector('summary')?.focus();
      }
    };
    document.addEventListener('pointerdown', closeOnPointer);
    document.addEventListener('keydown', closeOnEscape);
    return () => { document.removeEventListener('pointerdown', closeOnPointer); document.removeEventListener('keydown', closeOnEscape); };
  }, []);


  const close = useCallback((restoreFocus: boolean) => {
    setOpen(false);
    if (restoreFocus) toggleRef.current?.focus();
  }, []);

  // 링크로 이동하면 닫는다. 새 화면의 초점을 빼앗지 않도록 초점은 되돌리지 않는다.
  useEffect(() => { setOpen(false); }, [pathname]);

  useEffect(() => {
    const mq = window.matchMedia(DESKTOP_QUERY);
    const onChange = () => { if (mq.matches) setOpen(false); };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (!open) return;
    const links = () => Array.from(navRef.current?.querySelectorAll<HTMLElement>('a[href]') ?? []);
    links()[0]?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.preventDefault(); close(true); return; }
      if (e.key !== 'Tab') return;
      // 열린 동안 초점은 버튼과 메뉴 링크 안에서만 돈다.
      const ring = [toggleRef.current, ...links()].filter((el): el is HTMLElement => !!el);
      const i = ring.indexOf(document.activeElement as HTMLElement);
      const next = e.shiftKey ? (i <= 0 ? ring.length - 1 : i - 1) : (i === ring.length - 1 ? 0 : i + 1);
      e.preventDefault();
      ring[next]?.focus();
    };
    const onPointer = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!navRef.current?.contains(t) && !toggleRef.current?.contains(t)) close(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointer);
    return () => { document.removeEventListener('keydown', onKey); document.removeEventListener('pointerdown', onPointer); };
  }, [open, close]);

  return (
    <header className={styles.header}>
      <div className={styles.bar}>
        <div className={styles.brandGroup}>
          <a href="https://design-system-static-kit-hub.vercel.app/" className={styles.brand} aria-label="Static Kit 전체 앱 허브">Static Kit</a>
          <details ref={workspaceRef} onToggle={event => { if (event.currentTarget.open) setOpen(false); }}>
            <summary aria-label={`앱 이동 · 현재 ${workspaceCurrent[2]}`} style={{cursor:'pointer',whiteSpace:'nowrap',color:'var(--color-fg)',fontSize:'var(--text-sm)',fontWeight:'var(--weight-strong)',padding:'8px 2px'}}> {workspaceCurrent[2]}</summary>
            <nav aria-label="전체 앱 이동" style={{position:'absolute',top:'100%',left:'var(--gutter)',width:'min(320px, calc(100vw - 2 * var(--gutter)))',maxHeight:'calc(100dvh - var(--header-height) - 12px)',overflowY:'auto',background:'var(--color-bg)',border:'1px solid var(--color-line)',borderRadius:'var(--radius)',boxShadow:'var(--shadow-pop)',padding:'var(--space-2)',zIndex:21}}>
              {WORKSPACE_APPS.map(app => <a key={app[0]} href={workspaceHref(app)} aria-current={app[0]===CURRENT_APP?'location':undefined} onClick={()=>{if(workspaceRef.current) workspaceRef.current.open=false;}} style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:'var(--space-2)',minHeight:'var(--tap-min)',padding:'6px 10px',borderRadius:'var(--radius)',background:app[0]===CURRENT_APP?'var(--color-surface)':'transparent',color:'var(--color-fg)',textDecoration:'none',fontSize:'var(--text-sm)'}}><span>{app[1]} <small style={{color:'var(--color-muted)'}}>{app[2]}</small></span>{app[0]===CURRENT_APP?<small>현재 앱</small>:null}</a>)}
            </nav>
          </details>
        </div>
        <button
          ref={toggleRef}
          type="button"
          className={styles.toggle}
          aria-expanded={open}
          aria-controls="site-nav"
          onClick={() => { if (workspaceRef.current) workspaceRef.current.open = false; setOpen(o => !o); }}
        >
          <span className={styles.bars} aria-hidden="true"><i /></span>
          메뉴<span className="visually-hidden">{open ? ' 닫기' : ' 열기'}</span>
        </button>
        <nav id="site-nav" ref={navRef} className={styles.nav} data-open={open} aria-label="주요 메뉴">
          {NAV_ITEMS.map(item => (
            <Link key={item.href} href={item.href} prefetch={false} className={styles.link} data-secondary={item.secondary ? 'true' : undefined} aria-current={isNavActive(pathname, item) ? 'page' : undefined}>
              {item.href === '/materials' ? '재료 개요' : item.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
