// 印刷物のセットの月ごとの中身（tools/print-set/month.mjs）と、/print/ の頁に並ぶ月・大きさ（QUEUE Q-2291）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync, readdirSync } from 'node:fs';
import { kigoSheets, clockOf, hasHole } from '../tools/print-set/month.mjs';

test('季語の季節: 1 月は新年と冬、ほかの月は立春・立夏・立秋・立冬の区切り', () => {
  assert.deepEqual(kigoSheets('2027-01'), [['新年', 'table'], ['新年', 'words'], ['冬', 'words']]);
  const s = (m) => kigoSheets(`2027-${String(m).padStart(2, '0')}`)[0][0];
  assert.deepEqual([2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(s).join(''), '春春春夏夏夏秋秋秋冬冬');
  assert.equal(clockOf('2027-01').toISOString(), '2027-01-15T03:00:00.000Z');
});

test('クロスワードの盤: 四方を字に囲まれた空きだけを見つける', () => {
  const ring = [[0, 0], [0, 1], [0, 2], [1, 0], [1, 2], [2, 0], [2, 1], [2, 2]];
  assert.equal(hasHole(ring), true);
  assert.equal(hasHole(ring.filter((c) => c.join() !== '2,1')), false);
  assert.equal(hasHole([[0, 0], [0, 1], [1, 1]]), false);
});

const html = readFileSync(new URL('../print/index.html', import.meta.url), 'utf8');
const rows = [...html.matchAll(/<h2>(\d{4}) 年 (\d{1,2}) 月<\/h2>\s*<p class="link-row"><a class="download" href="\.\/noutore-reku-(\d{4})-(\d{2})\.pdf" download>PDF をダウンロード（A4・39 ページ・約 ([\d.]+) MB）/g)];

test('/print/ は新しい月が頭で、見出しの月と PDF の月が同じ。置いた PDF は全部並ぶ', () => {
  const months = rows.map((r) => `${r[3]}-${r[4]}`);
  assert.deepEqual(rows.map((r) => `${r[1]}-${r[2].padStart(2, '0')}`), months);
  assert.deepEqual(months, [...months].sort().reverse());
  const files = readdirSync(new URL('../print/', import.meta.url)).filter((f) => f.endsWith('.pdf')).map((f) => f.slice(13, 20)).sort().reverse();
  assert.deepEqual(months, files);
});

test('/print/ の大きさの字は、PDF の実の大きさ（10 進の MB、小数 1 桁）', () => {
  for (const r of rows) assert.equal(r[5], (statSync(new URL(`../print/noutore-reku-${r[3]}-${r[4]}.pdf`, import.meta.url)).size / 1e6).toFixed(1), r[0]);
});
