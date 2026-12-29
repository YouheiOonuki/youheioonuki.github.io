// 情シス・PC の 2 つの表（/it/）と総合の情シスの面に出す日付を、別館の公開データから data/top-board.json に作る。日付は手で書かない
//   終了日 … エンドボードの製品ごとの予定表 /ics/<製品>.ics。出す版は下の ENDS
//   予定   … ストップボードの /ahead.json（これから 60 日）
// 頁を開いた時には読まない（tests/privacy-facts.test.mjs）ので、60 日ぶんを焼き、過ぎた行は it/it.js と live.js が開いた時に外す。
//   node tools/top/board.mjs && node tools/top/genre.mjs && node tools/build-top.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const FILE = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'data', 'top-board.json');
const END_BASE = 'https://endboard.yorozu-craft.com/ics/', AHEAD = 'https://stopboard.yorozu-craft.com/ahead.json';
// [出す名前, エンドボードの製品, 版]
export const ENDS = [
  ['Windows Server 2016', 'windows-server', '2016'],
  ['SQL Server 2017', 'mssqlserver', '14.0'],
  ['Windows 11 25H2（Home・Pro）', 'windows', '11-25h2-w'],
  ['Windows 11 26H1（Home・Pro）', 'windows', '11-26h1-w'],
  ['Windows 11 26H2（Home・Pro）', 'windows', '11-26h2-w'],
];

/** ics は 製品 → 予定表の字。無い版は投げる（古い日付を残さない） */
export function endsFrom(ics) {
  return ENDS.map(([name, product, cycle]) => {
    const ev = (ics[product] || '').split('BEGIN:VEVENT').find((x) => x.includes(`UID:endboard/${product}/${cycle}@`)), d = ev && ev.match(/DTSTART;VALUE=DATE:(\d{4})(\d\d)(\d\d)/);
    if (!d) throw new Error(`エンドボードの ${product} に ${cycle} の終了日が無い`);
    return { name, end: d.slice(1).join('-') };
  }).sort((a, b) => (a.end < b.end ? -1 : a.end > b.end ? 1 : 0));
}

const jst = (v) => new Date(Date.parse(v) + 9 * 3600e3).toISOString().slice(0, 16);
/** ahead.json の予定を、始まりの順の行に。同じ相手の同じ時間の予定は 1 行、同じ名前で同じ時に始まる予定は先に終わる 1 つ。終わりの無い予定は出さない */
export function stopsFrom(ahead) {
  const slots = new Map();
  for (const x of ahead.items) {
    if (x.kind !== 'planned' || !x.end) continue;
    const k = [x.id, x.start, x.end, x.limited].join('|'), s = slots.get(k) || { name: x.name, services: [], kind: x.limited ? '一部制限' : 'メンテナンス', start: jst(x.start), end: jst(x.end) };
    if (x.service && !s.services.includes(x.service)) s.services.push(x.service);
    slots.set(k, s);
  }
  const seen = new Set();
  return [...slots.values()].map(({ services, name, ...x }) => ({ name: services.length ? `${name}（${services.join('、')}）` : name, ...x }))
    .sort((a, b) => (a.start + a.end < b.start + b.end ? -1 : a.start + a.end > b.start + b.end ? 1 : 0))
    .filter((x) => { const k = x.name + x.start; return !seen.has(k) && seen.add(k); });
}

export const STOP_ROWS = 8;
/** 表に出す行: まだ終わっていない予定のうち、名前ごとに次の 1 つを、始まりの順に 8 行まで（it/it.js が、開いた時に同じ選び方をする） */
export function stopShown(stops, now) {
  const names = new Set();
  return stops.filter((x) => x.end > now && names.size < STOP_ROWS && !names.has(x.name) && names.add(x.name));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const get = async (url) => { const r = await fetch(url); if (!r.ok) throw new Error(`${url} が ${r.status}`); return r; };
  const ics = {};
  for (const p of new Set(ENDS.map((x) => x[1]))) ics[p] = await (await get(END_BASE + p + '.ics')).text();
  const { about } = JSON.parse(readFileSync(FILE, 'utf8')), line = (x) => '    ' + JSON.stringify(x);
  const end = endsFrom(ics), stop = stopsFrom(await (await get(AHEAD)).json());
  writeFileSync(FILE, `{\n  "about": ${JSON.stringify(about)},\n  "end": [\n${end.map(line).join(',\n')}\n  ],\n  "stop": [\n${stop.map(line).join(',\n')}\n  ]\n}\n`);
  console.log(`書いた: data/top-board.json（終了日 ${end.length}・予定 ${stop.length}）`);
}
