import type {Metadata, Viewport} from 'next';
import type {ReactNode} from 'react';
import {SiteFooter} from '@/shell/SiteFooter';
import {SiteHeader} from '@/shell/SiteHeader';
import {SITE_NAME} from '@/lib/nav';
import './globals.css';
import {shellTheme} from '@/shell/shell-theme.server';

export const metadata: Metadata = {
  title: {default: `${SITE_NAME} · Core 재료 견본 비교`, template: `%s · ${SITE_NAME}`},
  description: '서체 시스템과 역할 견본의 실제 Core 출력을 비교합니다.',
};
export const viewport: Viewport = {width: 'device-width', initialScale: 1};

export default function RootLayout({children}: {children: ReactNode}) {
  const theme = shellTheme();
  return (
    <html lang="ko" data-shell-theme={theme.source} data-shell-type={theme.typeSource} data-shell-spacing={theme.spacingSource} style={theme.vars}>
      <body>
        <a href="#main" className="visually-hidden">본문으로 건너뛰기</a>
        <SiteHeader />
        <main id="main" tabIndex={-1}>{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
