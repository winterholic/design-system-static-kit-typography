// /fonts/[file] 이 서빙할 수 있는 파일의 허용 목록. 재료 레코드의 files 전부(없으면 단일 file)가 허용 대상이다.
export function fontAllowlist(webfonts) {
  const index = new Map();
  for (const record of Object.values(webfonts ?? {})) {
    const files = Array.isArray(record?.files) ? record.files : record?.file ? [{file: record.file, sha256: record.sha256}] : [];
    for (const f of files) if (typeof f?.file === 'string' && !index.has(f.file)) index.set(f.file, {file: f.file, sha256: f.sha256, record});
  }
  return index;
}
