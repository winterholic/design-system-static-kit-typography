'use client';
import {useState} from 'react';
import {EXPORT_FORMATS} from '@/lib/type-export.mjs';
import styles from './platform.module.css';

type Source = {kind: string; id: string; label: string; webfont?: {available?: boolean; active?: boolean}; [k: string]: unknown};
export type TypeExportChoice = {key: string; label: string; off: Source; on: Source | null};

/** 선택한 시스템 또는 프리셋을 CSS 변수, JSON, DTCG 로 보여 주고 복사·내려받기를 준다. 문자열 변환은 lib/type-export.mjs 가 하고, 값은 서버가 넘긴 Core 결과 그대로다. */
export function TypeExport({choices}: {choices: TypeExportChoice[]}) {
  const [key, setKey] = useState(choices[0]?.key ?? '');
  const [formatId, setFormatId] = useState('css');
  const [fonts, setFonts] = useState(true);
  const [notice, setNotice] = useState('');
  const choice = choices.find(item => item.key === key) ?? choices[0];
  if (!choice) return null;
  const source = fonts && choice.on ? choice.on : choice.off;
  const format = EXPORT_FORMATS.find(item => item.id === formatId) ?? EXPORT_FORMATS[0];
  const body = format.build(source as any);
  const copy = async () => { try { await navigator.clipboard.writeText(body); setNotice(`${format.label} 복사됨`); } catch { setNotice('복사하지 못했습니다. 아래 내용을 직접 선택해 주세요.'); } };
  const download = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([body], {type: `${format.mime};charset=utf-8`}));
    a.download = format.file(source as any);
    document.body.append(a); a.click(); a.remove(); URL.revokeObjectURL(a.href);
    setNotice(`${a.download} 내려받음`);
  };
  return <section className={styles.typeExport} data-testid="type-export" aria-labelledby="type-export-title">
    <h3 className={styles.typeSectionTitle} id="type-export-title">토큰 내보내기</h3>
    <p className={styles.meta}>Core가 계산한 역할 값을 그대로 옮깁니다. 크기·굵기·행간은 이 화면에서 바꾸지 않습니다.</p>
    <div className={styles.typeExportControls}>
      {choices.length > 1 ? <label className={styles.field}>내보낼 대상
        <select value={choice.key} onChange={event => { setKey(event.target.value); setNotice(''); }} data-testid="type-export-source">{choices.map(item => <option key={item.key} value={item.key}>{item.label}</option>)}</select>
      </label> : null}
      {choice.on ? <label className={styles.typeExportCheck}><input type="checkbox" checked={fonts} onChange={event => { setFonts(event.target.checked); setNotice(''); }} data-testid="type-export-webfonts" /> 번들 웹폰트 @font-face와 라이선스 문구 포함</label> : <span className={styles.meta}>번들 웹폰트 없이 시스템 서체 스택만 내보냅니다.</span>}
    </div>
    <div className={styles.typeExportTabs} role="group" aria-label="내보내기 형식">{EXPORT_FORMATS.map(item => <button key={item.id} type="button" className={styles.chipLink} aria-pressed={item.id === format.id} onClick={() => { setFormatId(item.id); setNotice(''); }}>{item.label}</button>)}</div>
    <pre className={styles.typeExportCode} tabIndex={0} aria-label={`${format.label} 내보내기 내용`} data-testid="type-export-output" data-format={format.id}>{body}</pre>
    <div className={styles.typeExportActions}>
      <button type="button" className={styles.chipLink} onClick={copy} data-testid="type-export-copy">{format.label} 복사</button>
      <button type="button" className={styles.chipLink} onClick={download} data-testid="type-export-download">{format.label} 다운로드</button>
      <span role="status" className={styles.meta}>{notice}</span>
    </div>
  </section>;
}
