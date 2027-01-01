// 総合のトップとジャンルの頁の絵の元（星の円盤）を、隣の repo のほしぞらさんぽのデータから作る
// 使い方: node tools/top/stars.mjs [隣の repo の在る場所]   … sky-stars.json を書く
//   sky-stars.json … 星（ほしぞらさんぽの星座の星と、カタログの 4.7 等まで）と星座の線・名前。J2000 のまま
import { projectsOf } from '../sync-common.mjs';
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import vm from 'node:vm';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const SIBLINGS = process.env.SIBLINGS_DIR || projectsOf(ROOT);   // 隣の repo。worktree から走らせても作業コピーの隣
const MAG = 4.7;        // ここまでの明るさの星を描く
const SOUTH = -58;      // 東京の地平線より上に出ない星は入れない
const DEG = Math.PI / 180;

export function skyData(dir) {
  const { CONS } = createRequire(join(dir, 'x.js'))('./hoshizora-sanpo/data.js');
  const ctx = {};
  vm.runInNewContext(readFileSync(join(dir, 'hoshizora-sanpo/catalog.js'), 'utf8') + ';this.C=CATALOG', ctx);
  const s = [], cons = [], vec = (h, d) => { const c = Math.cos(d * DEG); return [c * Math.cos(h * 15 * DEG), c * Math.sin(h * 15 * DEG), Math.sin(d * DEG)]; };
  const known = [], n = {};
  for (const c of CONS) {
    if (Math.max(...c.ss.map((x) => x[1])) < SOUTH + 12) continue;
    const at = s.length / 4;
    c.ss.forEach((x, i) => {
      s.push(Math.round(x[0] * 1000), Math.round(x[1] * 100), Math.round(x[2] * 100), Math.round((x[3] ?? 0.3) * 100));
      known.push(vec(x[0], x[1]));
      if (x[4] && x[2] < 1.4 && !x[6]) n[at + i] = x[4];
    });
    cons.push([c.jp.replace(/（.*$/, ''), at, c.ss.length, c.ln.flat(), c.id]);
  }
  const near = Math.cos(0.2 * DEG);
  for (let i = 0; i < ctx.C.length; i += 4) {
    const [ra, dec, mag, bv] = ctx.C.slice(i, i + 4);
    if (mag > MAG * 100 || dec < SOUTH * 100) continue;
    const v = vec(ra / 1000, dec / 100);
    if (known.some((k) => k[0] * v[0] + k[1] * v[1] + k[2] * v[2] > near)) continue;
    s.push(ra, dec, mag, bv);
  }
  return { s, cons, n };
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const dir = process.argv[2] || SIBLINGS;
  writeFileSync(join(ROOT, 'sky-stars.json'), JSON.stringify(skyData(dir)) + '\n');
  console.log('書いた: sky-stars.json');
}
