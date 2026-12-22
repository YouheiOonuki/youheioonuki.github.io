// 印刷物のセットの月ごとの中身（tools/print-set/month.mjs）と、/print/ の頁に並ぶ月・大きさ（QUEUE Q-2291）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { projectsOf } from '../tools/sync-common.mjs';
import { kigoSheets, clockOf, firstDay, inMonth, holidayMarks, EVENT_MONTHS, WORD_TABLES } from '../tools/print-set/month.mjs';

const MONTHS = Array.from({ length: 12 }, (_, i) => `2027-${String(i + 1).padStart(2, '0')}`);

test('季語の季節: 1 月は新年と冬、11 月は秋と冬、ほかの月は立春・立夏・立秋・立冬の区切り', () => {
  assert.deepEqual(kigoSheets('2027-01'), [['新年', 'table'], ['新年', 'words'], ['冬', 'table']]);
  assert.deepEqual(kigoSheets('2027-11'), [['秋', 'words'], ['冬', 'table'], ['冬', 'words']]);
  assert.deepEqual([2, 3, 4, 5, 6, 7, 8, 9, 10, 12].map((m) => kigoSheets(MONTHS[m - 1])[0][0]).join(''), '春春春夏夏夏秋秋秋冬');
  assert.equal(clockOf('2027-01').toISOString(), '2027-01-15T03:00:00.000Z');
  assert.equal(firstDay('2027-01'), '2027-01-01');
});

test('行事の語: 来る月にだけ出す。行事でない語はいつでも出す', () => {
  for (const w of ['クリスマス', '大晦日', '年越', '除夜の鐘', '餅搗き', '冬至', '柚子湯']) assert.deepEqual(MONTHS.filter((m) => inMonth(w, m)), ['2027-12'], w);
  for (const w of ['正月', '初詣', '双六', '凧揚']) assert.deepEqual(MONTHS.filter((m) => inMonth(w, m)), ['2027-01'], w);
  for (const w of ['雪', '炬燵', 'constructor']) assert.equal(MONTHS.every((m) => inMonth(w, m)), true, w);
});

test('祝日の印: その月の分だけ。振替休日は「休」。表に無い年は止める', () => {
  const C = { HOLIDAY_YEARS: { from: 2027, to: 2027 }, HOLIDAYS: { '2027-01-01': '元日', '2027-01-11': '成人の日', '2027-03-21': '春分の日', '2027-03-22': '休日' } };
  assert.deepEqual(holidayMarks('2027-01', C), { '1/1': '祝', '1/11': '祝' });
  assert.deepEqual(holidayMarks('2027-03', C), { '3/21': '祝', '3/22': '休' });
  assert.deepEqual(holidayMarks('2027-06', C), {});
  assert.throws(() => holidayMarks('2028-01', C), /2028 年の祝日/);
});

/* ---------- 隣の otasuke の語の表と紙（手元にあるときだけ） ---------- */
const OTASUKE = join(process.env.PROJECTS || projectsOf(fileURLToPath(new URL('..', import.meta.url))), 'otasuke');
const skip = existsSync(join(OTASUKE, 'kigo/kigo-data.js')) ? false : 'otasuke が無い: ' + OTASUKE;
const load = (f) => createRequire(import.meta.url)(join(OTASUKE, f));
const tables = (month) => WORD_TABLES.map(({ file, filter }) => filter(load(file), month));

test('12 か月とも: 載る語の説明とカギに、その月に来ない行事の日が無い', { skip }, () => {
  // 説明とカギに書いて在る行事の日 → 来る月。「正月に食べる」「年賀状にも使う」のように、いつでも在る物の由来を言うカギは当たらない
  const DATED = [[/大晦日|年末|十二月(二十五|三十一)日|冬至の日/, [12]], [/一月一日|一月七日|元日の|正月の遊び|新年に(は|初)/, [1]], [/節分の日/, [2]], [/三月三日/, [3]], [/端午の節句|五月の第二日曜日/, [5]], [/七月七日|星に願い/, [7, 8]], [/お盆/, [7, 8]], [/十五夜|秋の満月/, [9, 10]]];
  for (const month of MONTHS) {
    const [kigo, kana] = tables(month);
    const seasons = new Set(kigoSheets(month).map((s) => s[0]));
    const texts = kigo.filter((r) => seasons.has(r[0])).map((r) => [r[1], r[3]]).concat(kana.map((r) => [r[0], r[1]]));
    for (const [w, t] of texts) for (const [re, ms] of DATED) if (re.test(t)) assert.ok(ms.includes(Number(month.slice(5))), `${month} ${w}: ${t}`);
  }
});

test('行事の表の語は、どれも otasuke の語の表に在る', { skip }, () => {
  const all = new Set(WORD_TABLES.flatMap(({ file, name }) => { const t = load(file); return name === 'NotoreKanji' ? Object.values(t).flat().map((r) => r[0]) : t.map((r) => r[name === 'KigoData' ? 1 : 2]); }));
  assert.deepEqual(Object.keys(EVENT_MONTHS).filter((w) => !all.has(w)), []);
});

test('季語の紙は、12 か月とも大きい字で 5 枚', { skip }, () => {
  const Sheet = load('kigo/sheet.js'), known = load('constants.js').sekki.table;
  for (const month of MONTHS) {
    const [kigo] = tables(month);
    const n = kigoSheets(month).map(([season, form]) => Sheet.buildSheets({ season, form, yomi: true, size: 'large' }, kigo, month + '-15', known, '').sheets);
    assert.equal(n.reduce((a, b) => a + b), 5, `${month}: ${n}`);
  }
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
