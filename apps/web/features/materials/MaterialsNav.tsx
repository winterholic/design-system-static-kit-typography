import {OwnerLink as Link, ownerAvailable} from '@/lib/OwnerLinks';
import type {ReactNode} from 'react';
import {platformReady} from '@/features/platform/platform.server';
import styles from './materials.module.css';

const SECTIONS = [
  {id: 'overview', href: '/materials', label: '재료 개요'},
  {id: 'color', href: '/materials/palettes', label: '색상 작업대'},
  {id: 'typography', href: '/materials/typography', label: '타이포그래피'},
  {id: 'styles', href: '/materials/styles', label: '표면·모션·상태'},
  {id: 'foundations', href: '/materials/foundations', label: '기초 재료'},
  {id: 'components', href: '/components', label: '컴포넌트'},
  {id: 'charts', href: '/components?category=charts', label: '차트'},
  {id: 'layouts', href: '/components?category=layouts', label: '레이아웃'},
] as const;
export type MaterialsSection = (typeof SECTIONS)[number]['id'] | 'palettes';

/** Library 하위 탐색: 기존 Materials 및 Components 주소를 하나의 사용자 영역으로 연결한다. */
export function MaterialsNav({current, compact = false}: {current: MaterialsSection; compact?: boolean}) {
  const ready = platformReady();
  const candidates = SECTIONS.filter(s => ready || s.id !== 'styles').map(s => ({...s, href: s.id === 'color' && !ready ? '/materials/color' : s.href}));
  // 형제 앱 origin이 없으면 그 링크는 숨기고, 빠진 개수를 한 줄로만 알린다.
  const shown = candidates.filter(s => s.id === current || ownerAvailable(s.href));
  const hidden = candidates.length - shown.length;
  return (
    <nav className={compact ? `${styles.subnav} ${styles.subnavCompact}` : styles.subnav} aria-label="재료 종류" data-testid="library-nav">
      {shown.map(s => <Link key={s.id} href={s.href} prefetch={false} className={styles.subLink} aria-current={s.id === current || (s.id === 'color' && current === 'palettes') ? 'page' : undefined}>{s.label}</Link>)}
      {hidden > 0 ? <span className={styles.subNote} data-handoff-unavailable title="형제 작업 공간 주소(STATIC_KIT_*_ORIGIN)가 설정되면 이 자리에 링크가 나타납니다.">다른 작업 공간 {hidden}곳은 연결 전</span> : null}
    </nav>
  );
}

/** Known catalog kinds point to the same indexed search, not another inventory. */
export function LibraryKindLink({kind, children}: {kind: string; children: ReactNode}) {
  return <Link className={styles.kindReturn} href={`/components?kind=${encodeURIComponent(kind)}`} prefetch={false} data-testid="library-kind-return">{children}</Link>;
}
