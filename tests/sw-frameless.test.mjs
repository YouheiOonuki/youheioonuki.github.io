// sw.js を持つ repo は、共通の枠（/* yorozu-common:begin sw … */。正本 tools/common/sw-frame.js）か、枠を持たない印
// （/* yorozu-common:sw-frameless — 〈訳〉 */）のどちらかを持つ（yorozu-plans D1333・Q-1588。Q-1569 の起こし直し）。
// 枠の対象は並びでなく走査で決まるので、外す repo の並びは持たない。訳は repo の側の sw.js の印の行が持つ。
// 対象は本館に乗る repo（robots.txt の Sitemap 行 = HONKAN）の作業コピー。場所は projectsOf（YOROZU_PROJECTS か git の本体の 1 つ上）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { HONKAN, projectsOf, version } from '../tools/sync-common.mjs';

const PROJECTS = projectsOf(fileURLToPath(new URL('..', import.meta.url)));
const FRAMELESS_MARK = /\/\* yorozu-common:sw-frameless — \S/;
const SKIP = new Set(['node_modules', '.git']);

function swFiles(dir) {
  const out = [];
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (SKIP.has(e.name)) continue;
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...swFiles(p));
    else if (e.name === 'sw.js') out.push(p);
  }
  return out;
}

const present = HONKAN.filter((r) => existsSync(join(PROJECTS, r)));

test('sw.js を持つ repo は、枠の印か、枠を持たない印（訳つき）のどちらかを持つ', { skip: present.length === 0 && '隣の repo が無い（CI など）' }, () => {
  const rows = present.flatMap((r) => swFiles(join(PROJECTS, r)).map((f) => {
    const t = readFileSync(f, 'utf8');
    return { name: `${r}/${relative(join(PROJECTS, r), f).replace(/\\/g, '/')}`, frame: version(t) === 'sw', frameless: FRAMELESS_MARK.test(t) };
  }));
  assert.ok(rows.length > 0, 'sw.js が 1 つも見つからない（走査の場所が違う）');
  assert.deepEqual(rows.filter((x) => !x.frame && !x.frameless).map((x) => x.name), [], '枠の印も、枠を持たない印も無い sw.js');
  assert.deepEqual(rows.filter((x) => x.frame && x.frameless).map((x) => x.name), [], '枠の印と、枠を持たない印の両方を持つ sw.js');
});
