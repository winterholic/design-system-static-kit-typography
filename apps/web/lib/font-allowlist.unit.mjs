import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {join} from 'node:path';
import {queryMaterials} from '@winterholic/design-system-static-kit/service';
import {fontAllowlist} from './font-allowlist.mjs';

const dir = join(import.meta.dirname, '../assets/fonts');
const sha = b => createHash('sha256').update(b).digest('hex');
const webfonts = queryMaterials({view: 'typography'}).value.webfonts;
const allow = fontAllowlist(webfonts);

test('allowlist covers every file of every webfont record, including multi-file records', () => {
  for (const w of Object.values(webfonts)) for (const f of (w.files ?? [{file: w.file}])) assert.ok(allow.has(f.file), f.file);
  for (const name of ['IBMPlexSansKR-Regular.woff2', 'IBMPlexSansKR-Medium.woff2', 'IBMPlexSansKR-SemiBold.woff2', 'IBMPlexSansKR-Bold.woff2', 'NanumMyeongjo-Regular.woff2', 'NanumMyeongjo-Bold.woff2', 'PretendardGOVVariable.woff2']) assert.ok(allow.has(name), name);
});

test('names outside the records stay disallowed', () => {
  for (const name of ['IBMPlexSansKR-Light.woff2', 'NanumMyeongjo-ExtraBold.woff2', 'IBMPlexSansKR-OFL.txt', '../package.json', 'unknown.woff2', '']) assert.equal(allow.has(name), false, name);
  assert.equal(fontAllowlist(undefined).size, 0);
});

test('every allowed file exists in the repository assets with the exact recorded digest', () => {
  for (const [file, rec] of allow) assert.equal(sha(readFileSync(join(dir, file))), rec.sha256, file);
});

test('every woff2 and OFL in the assets folder is declared by a record (no orphan binaries)', () => {
  const declared = new Set([...allow.keys(), ...Object.values(webfonts).map(w => w.licenseFile)]);
  for (const f of readdirSync(dir)) assert.ok(declared.has(f), 'undeclared asset ' + f);
});
