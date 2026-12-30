// 情シス・PC の終了日とメンテナンス予定（data/top-board.json。tools/top/board.mjs が別館の公開データから作る）
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ENDS, endsFrom, stopsFrom, stopShown, STOP_ROWS } from '../tools/top/board.mjs';

const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const board = JSON.parse(read('data/top-board.json'));
const plan = (o) => ({ id: 'a', name: '甲銀行', service: null, kind: 'planned', limited: false, start: '2027-01-10T00:00+09:00', end: '2027-01-10T08:00+09:00', ...o });

test('終了日: エンドボードの予定表の日付をそのまま使う。版が無ければ止まる', () => {
  const ev = ([, product, cycle], d) => `BEGIN:VEVENT\r\nUID:endboard/${product}/${cycle}@yorozu-craft.com\r\nDTSTART;VALUE=DATE:${d}\r\nEND:VEVENT\r\n`, ics = {};
  ENDS.forEach((e, i) => { ics[e[1]] = (ics[e[1]] || '') + ev(e, `203${9 - i}1010`); });
  const out = endsFrom(ics);
  assert.deepEqual(out.map((x) => x.end), [...out.map((x) => x.end)].sort());
  assert.equal(out.find((x) => x.name === ENDS[0][0]).end, '2039-10-10');
  assert.throws(() => endsFrom({ ...ics, windows: '' }), /終了日が無い/);
});

test('予定: 同じ相手・同じ時間は 1 行、障害と終わりの無い予定は入れない、時刻は日本時間', () => {
  const out = stopsFrom({ items: [
    plan({ service: '振込' }), plan({ service: '入金' }), plan({ kind: 'incident', name: '障害' }), plan({ name: '終わりなし', id: 'b', end: null }),
    plan({ id: 'c', name: '乙', limited: true, start: '2027-01-01T00:00Z', end: '2027-01-01T01:00Z' }),
    plan({ id: 'd', name: '丙', end: '2027-01-11T00:00+09:00' }), plan({ id: 'd', name: '丙' }),
  ] });
  assert.deepEqual(out, [
    { name: '乙', kind: '一部制限', start: '2027-01-01T09:00', end: '2027-01-01T10:00' },
    { name: '甲銀行（振込、入金）', kind: 'メンテナンス', start: '2027-01-10T00:00', end: '2027-01-10T08:00' },
    { name: '丙', kind: 'メンテナンス', start: '2027-01-10T00:00', end: '2027-01-10T08:00' },
  ]);
});

test('出す行: 過ぎた予定は出さず、同じ名前は次の 1 つだけ、始まりの順に 8 行まで', () => {
  const s = (name, d) => ({ name, start: `2027-01-${d}T00:00`, end: `2027-01-${d}T02:00` });
  const list = [s('甲', '01'), s('甲', '05'), s('甲', '09'), ...[...'abcdefghij'].map((x) => s(x, '10'))];
  assert.deepEqual(stopShown(list, '2027-01-02T00:00').slice(0, 2), [s('甲', '05'), s('a', '10')]);
  assert.equal(stopShown(list, '2027-01-02T00:00').length, STOP_ROWS);
  assert.deepEqual(stopShown(list, '2027-01-10T02:00'), []);
});

test('/it/ と総合の日付は data/top-board.json と同じ', () => {
  const it = read('it/index.html'), top = read('index.html');
  for (const x of board.end) assert.ok(it.includes(`<th scope="row">${x.name}<td>${x.end}<`) && top.includes(`${x.name}&quot;,&quot;${x.end} サポート終了`), x.name);
  const rows = [...it.matchAll(/<table class="it-stop">([\s\S]*?)<\/table>/g)][0][1].match(/<tr data-end="[^"]+"/g).map((x) => x.slice(14, -1));
  assert.deepEqual(rows, board.stop.slice(-rows.length).map((x) => x.end));
  assert.equal(new Set(board.stop.map((x) => x.name + x.start)).size, board.stop.length);
});
