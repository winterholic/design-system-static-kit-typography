import {OwnerLink, ownerAvailable} from '@/lib/OwnerLinks';
import {GITHUB_URL,SITE_NAME} from '@/lib/nav';
import styles from './SiteFooter.module.css';
export function SiteFooter(){return <footer className={styles.footer}><div className={styles.inner}><p className={styles.copy}>{SITE_NAME} · 실제 Core 재료 견본</p><ul className={styles.links}>{ownerAvailable('/docs')?<li><OwnerLink href="/docs" prefetch={false}>Docs</OwnerLink></li>:null}<li><a href={GITHUB_URL} rel="noopener">원본 GitHub</a></li></ul></div></footer>;}
