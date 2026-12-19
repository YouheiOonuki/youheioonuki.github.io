// インフラダッシュボードの配る形の芯 tools/common/calc/infra-board.js のテスト（yorozu-plans QUEUE Q-771）
// 相手の一覧も区間も合成（相手の名前・題・URL は作った物。実在の相手の値ではない）。外の口に要求を出さない
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const SRC = fileURLToPath(new URL('../tools/common/calc/infra-board.js', import.meta.url));
const B = require(SRC);
const T = require(fileURLToPath(new URL('../tools/common/calc/teishi.js', import.meta.url)));

const NOW = '2026-11-24T03:00';            // 火曜 3 時（JST）
const NOW_Z = '2026-11-23T18:00:00.000Z';  // 同じ時刻（UTC）
const READ = '2026-11-23T17:55:00.000Z';   // 5 分前に読めた
const base = { scope: 'world', country: 'global', field: '業務の SaaS', column: 'shigoto', mode: 'auto', checked: READ };
const auto = (id, name) => ({ ...base, id, name, stops: ['全体'], page: `https://status.example.com/${id}`, source: { method: 'statuspage', urls: [`https://status.example.com/${id}/api`] } });
const kurashi = (o) => ({ column: 'kurashi', field: '銀行', scope: 'national', country: 'JP', mode: 'ledger', checked: '2026-11-19',
  page: `https://example.invalid/${o.id}`, source: { method: 'page', urls: [] }, extra: [], ...o });
// 臨時の区間（お知らせの URL つき。決まった休止の規則は台帳に書かない。D757・Q-996）
const ex = (service, start, end, o = {}) => ({ service, start, end, url: `https://example.invalid/notice/${start}`, ...o });

const SA = auto('sa', '相手 A');
const SB = auto('sb', '相手 B');
const SC = auto('sc', '相手 C');
const KA = kurashi({ id: 'ka', name: '相手 K', stops: ['ネットバンキング', 'ATM'],
  extra: [ex('ATM', '2026-11-23T23:30', '2026-11-24T05:00'), ex('ATM', '2026-11-24T23:30', '2026-11-25T05:00'),
          ex('ATM', '2026-11-27T23:30', '2026-11-28T05:00'), ex('ネットバンキング', '2026-11-28T00:00', '2026-11-28T06:00')] });
const KN = kurashi({ id: 'kn', name: '相手 N', stops: ['ATM'] });                    // 予定なし
const KO = kurashi({ id: 'ko', name: '相手 O', checked: '2026-11-15', stops: ['ATM'],  // 9 日前 → 古い
  extra: [ex('ATM', '2026-11-24T00:00', '2026-11-24T06:00')] });
const PARTNERS = [SA, SB, SC, KA, KN, KO];

// 止まる予定（Q-770 の出力）。古い KO の分も、わざと混ぜる
const teishi = T.upcoming([KA, KN, KO].map(r => ({ ...r, checked: '2026-11-19', mode: 'ledger' })), NOW);
// 障害と予定メンテナンス（yorozu-cron の Q-739・Q-777・Q-779 の形。時刻は UTC）
const inc = (o) => ({ id: 'i1', start: '2026-11-23T17:00:00.000Z', end: null, impact: 'major', title: '作った題', url: 'https://status.example.com/i/1', ...o });
const SPANS_BUSY = [
  inc({ service: 'sa', id: 'a1', start: '2026-11-23T17:00:00.000Z', impact: 'major' }),                                   // Q-739: kind 無し
  inc({ service: 'sb', id: 'b1', start: '2026-11-23T16:00:00.000Z', end: '2026-11-23T20:00:00.000Z', impact: 'minor', kind: 'planned' }), // Q-777
  ...teishi,
];

const build = (spans, o = {}) => B.build(o.partners ?? PARTNERS, spans, o.now ?? NOW, 'ing' in o ? o.ing : NOW_Z);

test('何も止まっていない: stopped は空で nothing が真。区間の無い相手は「予定なし」、取り込みの時刻を持つ', () => {
  const { now, ahead } = build(teishi, { now: '2026-11-24T12:00', ing: '2026-11-24T11:58' });
  assert.deepEqual(now.stopped, []);
  assert.equal(now.nothing, true);
  assert.equal(now.ingestOld, false);
  assert.equal(now.ingestedAt, '2026-11-24T11:58+09:00');
  // sa・sb・sc は 5 分前でなく 12 時から見て 9 時間前に読めた → 確かめられていない
  assert.deepEqual(now.unconfirmed.map(p => p.id), ['sa', 'sb', 'sc', 'ko']);
  assert.ok(!('link' in now) && !('link' in ahead));   // リンクだけの型は無くした（Q-1256）
  assert.deepEqual(now.none, { count: 1, partners: [{ id: 'kn', name: '相手 N', column: 'kurashi', field: '銀行', mode: 'ledger', url: 'https://example.invalid/kn', checked: '2026-11-19', url_lang: 'ja' }] });
  assert.equal(ahead.items[0].start, '2026-11-24T23:30+09:00');
});

test('同時に 3 つ: 重い順（major → minor → 欄の無い止まる予定は unknown）、同じ重さは始まりの早い順', () => {
  const { now } = build(SPANS_BUSY);
  assert.equal(now.nothing, false);
  assert.deepEqual(now.stopped.map(x => [x.id, x.kind, x.impact]), [['sa', 'incident', 'major'], ['sb', 'planned', 'minor'], ['ka', 'planned', 'unknown']]);
  assert.deepEqual(now.stopped[0], { id: 'sa', name: '相手 A', column: 'shigoto', field: '業務の SaaS', service: null, title: '作った題', kind: 'incident', impact: 'major',
    color: 'red', limited: false, start: '2026-11-24T02:00+09:00', end: null, url: 'https://status.example.com/i/1', checked: null, lastRead: null });
  assert.deepEqual(now.stopped[2], { id: 'ka', name: '相手 K', column: 'kurashi', field: '銀行', service: 'ATM', title: null, kind: 'planned', impact: 'unknown',
    color: 'blue', limited: false, start: '2026-11-23T23:30+09:00', end: '2026-11-24T05:00+09:00', url: 'https://example.invalid/ka', checked: '2026-11-19', lastRead: null, go: 'list', url_lang: 'ja' });
  // 同じ重さ（minor）: sc の障害は 0 時から、sb の予定メンテナンスは 1 時から → sc が先
  const more = build([...SPANS_BUSY, inc({ service: 'sc', id: 'c1', start: '2026-11-23T15:00:00Z', impact: 'minor' })]).now;
  assert.deepEqual(more.stopped.map(x => x.id), ['sa', 'sc', 'sb', 'ka']);
  // 古い KO の止まる予定は出ない
  assert.ok(!more.stopped.some(x => x.id === 'ko' || x.id === 'kl'));
});

test('日またぎ: 23:30〜翌 5:00 の区間は、3 時のいまに出て、ahead の並びでも次の夜 23:30 に始まる回が続く', () => {
  const { now, ahead } = build(teishi);
  assert.ok(now.stopped.some(x => x.id === 'ka' && x.start === '2026-11-23T23:30+09:00' && x.end === '2026-11-24T05:00+09:00'));
  const ka = ahead.items.filter(x => x.id === 'ka' && x.service === 'ATM');
  assert.deepEqual([ka[0].start, ka[1].start], ['2026-11-23T23:30+09:00', '2026-11-24T23:30+09:00']);
  assert.equal(ahead.from, '2026-11-24T03:00+09:00');
  assert.equal(ahead.until, '2027-01-23T03:00+09:00');
  // 障害（終わりが決まらない）は ahead に入らない。予定メンテナンスは入る
  const a2 = build(SPANS_BUSY).ahead;
  assert.ok(!a2.items.some(x => x.kind === 'incident'));
  assert.ok(a2.items.some(x => x.id === 'sb'));
  assert.deepEqual(a2.items.map(x => x.start), [...a2.items.map(x => x.start)].sort());
});

test('t が先の日時: その時点に止まっている物、「ほか N 件は予定なし」の N。範囲の外は何も言わない', () => {
  const { ahead } = build(SPANS_BUSY);
  const night = B.at(ahead, '2026-11-24T23:45');
  assert.equal(night.inRange, true);
  assert.deepEqual(night.stopped.map(x => [x.id, x.service]), [['ka', 'ATM']]);
  // 確かめた相手は sa・sb・sc（5 分前に読めた）と ka・kn。23:45 に止まっているのは ka だけ → N は 4
  assert.equal(night.none.count, 4);
  assert.deepEqual(night.none.partners.map(p => p.id), ['sa', 'sb', 'sc', 'kn']);
  const sat = B.at(ahead, '2026-11-28T00:00');                         // 土曜 0 時: ネットバンキングと ATM
  assert.deepEqual(sat.stopped.map(x => x.service), ['ATM', 'ネットバンキング']);
  const nine = B.at(ahead, '2026-11-25T09:00');                         // あすの朝 9 時: 何も止まっていない
  assert.deepEqual(nine.stopped, []);
  assert.equal(nine.none.count, 5);
  assert.deepEqual(B.at(ahead, '2026-11-24T23:45', { column: 'shigoto' }).none.partners.map(p => p.id), ['sa', 'sb', 'sc']);
  const far = B.at(ahead, '2027-02-01T00:00');
  assert.deepEqual(far, { inRange: false, stopped: [], others: [], none: null });
  assert.equal(B.at(ahead, '2026-11-24T02:59').inRange, false);       // ahead の始まりより前
});

test('確かめられていない相手は「予定なし」に入らない（auto 15 分超・ledger 8 日超）', () => {
  const late = { ...SC, checked: '2026-11-23T17:44:59Z' };            // 15 分 1 秒前
  const edge = { ...SB, checked: '2026-11-23T17:45:00Z' };            // ちょうど 15 分前 → まだ確かめられている
  const none = { ...SA, checked: undefined };                          // 一度も読めていない
  const { now, ahead } = build([], { partners: [none, edge, late, KN, KO] });
  assert.deepEqual(now.unconfirmed.map(p => p.id), ['sa', 'sc', 'ko']);
  // 「時点」は渡された checked をそのまま出す。auto も null にしない。渡さなければ null（D660・Q-841）
  assert.deepEqual(now.unconfirmed.map(p => [p.id, p.checked]), [['sa', null], ['sc', '2026-11-23T17:44:59Z'], ['ko', '2026-11-15']]);
  assert.deepEqual(now.none.partners.map(p => [p.id, p.checked]), [['sb', '2026-11-23T17:45:00Z'], ['kn', '2026-11-19']]);
  assert.deepEqual(ahead.partners.map(p => [p.id, p.checked]), [['sb', '2026-11-23T17:45:00Z'], ['kn', '2026-11-19']]);
  assert.deepEqual(now.none.partners.map(p => p.id), ['sb', 'kn']);
  assert.deepEqual(ahead.partners.map(p => p.id), ['sb', 'kn']);
  assert.deepEqual(B.at(ahead, '2026-11-25T00:00').none.partners.map(p => p.id), ['sb', 'kn']);
  // 8 日の境目: 11-16 は 8 日前でまだ出す、11-15 は 9 日前で出さない（teishi.js と同じ線）
  const k8 = { ...KO, checked: '2026-11-16' };
  assert.ok(build(T.upcoming([k8], NOW), { partners: [k8] }).now.stopped.some(x => x.id === 'ko'));
  assert.deepEqual(build(T.upcoming([{ ...KO, checked: '2026-11-16' }], NOW), { partners: [KO] }).now.stopped, []);
  // 確かめられていない auto の相手の区間は出す（前の値を消さない）が、N には数えない。最後に読めた時刻を区間に付ける
  const r = build([inc({ service: 'sc', id: 'c9' })], { partners: [late, KN] });
  assert.deepEqual(r.now.stopped.map(x => [x.id, x.lastRead]), [['sc', '2026-11-24T02:44+09:00']]);
  assert.deepEqual(r.now.none.partners.map(p => p.id), ['kn']);
});

test('取り込みが 15 分より古い: 機械で取る相手の行を出さず nothing も立てない。台帳の最中の休止は出す。ちょうど 15 分は古くない', () => {
  const old = build(SPANS_BUSY, { ing: '2026-11-24T02:44:59' }).now;
  assert.equal(old.ingestOld, true);
  assert.deepEqual(old.stopped.map(x => [x.id, x.service]), [['ka', 'ATM']]);   // 台帳の最中の休止だけ（D766）
  assert.equal(old.nothing, false);
  assert.equal(old.ingestedAt, '2026-11-24T02:44+09:00');
  const edge = build(SPANS_BUSY, { ing: '2026-11-24T02:45' }).now;
  assert.equal(edge.ingestOld, false);
  assert.equal(edge.stopped.length, 3);
  const never = build(SPANS_BUSY, { ing: null }).now;   // 取り込みの時刻が無い
  assert.equal(never.ingestOld, true);
  assert.deepEqual(never.stopped.map(x => x.id), ['ka']);
  assert.equal(build(teishi.filter(x => x.id !== 'ka').concat(SPANS_BUSY.slice(0, 2)), { ing: null }).now.stopped.length, 0);   // 台帳の最中が無ければ空
  assert.equal(B.isOld('2026-11-24T02:45+09:00', '2026-11-24T03:00'), false);
  assert.equal(B.isOld('2026-11-24T02:45+09:00', '2026-11-24T03:01'), true);
});

test('形の不揃い: kind 無しは障害。置けない区間は unplaced に数える', () => {
  const spans = [
    { service: 'sb', id: 's2', start: '2026-11-23T17:30:00.000Z', end: null, impact: 'minor', title: '作った不調', url: 'javascript:alert(1)', kind: 'incident' },
    { service: 'zz', id: 's3', start: '2026-11-23T17:30:00.000Z', end: null, impact: 'major', title: '一覧に無い', url: 'https://x.example/' },
    { service: 'sc', id: 's4', start: 'きのう', end: null, impact: 'major', title: '時刻が読めない', url: 'https://x.example/' },
    { service: 'sc', id: 's5', start: '2026-11-23T17:30:00Z', end: '2026-11-23T17:30:00Z', impact: 'major', title: '長さ 0', url: 'https://x.example/' },
    { service: 'sc', id: 's6', start: '2026-11-23T17:30:00Z', end: null, impact: 'major', title: '知らない kind', url: 'https://x.example/', kind: 'other' },
    { service: 'kn', id: 's7', start: '2026-11-23T17:30:00Z', end: null, impact: 'major', title: 'くらしの題は出さない', url: 'https://x.example/k' },
    { service: 'sm', id: 's8', start: '2026-11-23T17:30:00Z', end: null, impact: 'major', title: 'リンクだけの相手', url: 'https://x.example/m' },
  ];
  const { now, ahead } = build(spans);
  assert.deepEqual(now.stopped.map(x => [x.id, x.kind, x.title, x.url]), [['kn', 'incident', null, 'https://x.example/k'], ['sb', 'incident', '作った不調', 'https://status.example.com/sb']]);
  assert.equal(now.unplaced, 5);
  assert.equal(ahead.unplaced, 5);
  assert.ok(!('blocked' in ahead));
});

test('終わりの無い予定（Slack の scheduled）: 始まる前は ahead にだけ始まりの時刻で並び、始まった後は now に入る。相手を止めない', () => {
  const plan = { service: 'sa', id: 'p1', start: '2026-11-24T22:00+09:00', end: null, impact: 'none', title: '作った予定', url: 'https://status.example.com/p1', kind: 'planned' };
  const before = build([plan, ...teishi]);
  assert.ok(!before.now.stopped.some(x => x.id === 'sa'));   // 始まっていない予定は now に入れない
  const p = before.ahead.items.find(x => x.id === 'sa');
  assert.deepEqual([p.start, p.end, p.kind, p.color], ['2026-11-24T22:00+09:00', null, 'planned', 'blue']);
  const idx = before.ahead.items.indexOf(p);
  assert.equal(before.ahead.items[idx + 1].start, '2026-11-24T23:30+09:00');   // 始まりの順に並ぶ
  assert.equal(before.ahead.unplaced, build(teishi).ahead.unplaced);   // 終わりの無い予定は置かない側に入らない
  assert.ok(!before.now.none.partners.some(x => x.id === 'sa'));                 // 予定が在るので「予定なし」でない
  // t で絞る: 始まり以後なら返す、前なら返さない
  assert.deepEqual(B.at(before.ahead, '2026-11-24T21:59').stopped.map(x => x.id), []);
  assert.deepEqual(B.at(before.ahead, '2026-11-26T12:00').stopped.map(x => x.id), ['sa']);
  // 始まった後（23 時のいま。取り込みは 22:58）
  const after = build([plan], { now: '2026-11-24T23:00', ing: '2026-11-24T22:58' });
  assert.deepEqual(after.now.stopped.map(x => [x.id, x.end]), [['sa', null]]);
  // 始まっていない障害も now に入れない
  const future = build([{ ...plan, kind: 'incident', impact: 'major' }]);
  assert.deepEqual(future.now.stopped, []);
});

test('色の段 5 通り: critical・major は red、minor・unknown・none は amber、planned は impact によらず blue', () => {
  const imps = ['critical', 'major', 'minor', 'unknown', 'none'];
  const spans = imps.map((imp, i) => inc({ service: 'sa', id: 'c' + i, impact: imp }));
  const got = build(spans).now.stopped.map(x => [x.impact, x.color]);
  assert.deepEqual(got, [['critical', 'red'], ['major', 'red'], ['minor', 'amber'], ['unknown', 'amber'], ['none', 'amber']]);
  assert.equal(build([inc({ service: 'sa', impact: 'critical', kind: 'planned', end: '2026-11-23T20:00:00Z' })]).now.stopped[0].color, 'blue');
  assert.ok(build(teishi).ahead.items.every(x => x.color === 'blue'));
});

test('t で絞ると予定だけ: いま続いている障害は、t がその先でも出ない', () => {
  const { ahead } = build(SPANS_BUSY);
  const r = B.at(ahead, '2026-11-24T03:30');
  assert.ok(!r.stopped.some(x => x.kind === 'incident' || x.id === 'sa'));
  assert.deepEqual(r.stopped.map(x => x.id), ['ka', 'sb']);
  // ahead に障害を混ぜても（作り手の誤り）、t には出さない
  const mixed = { ...ahead, items: [...ahead.items, { id: 'sa', column: 'shigoto', kind: 'incident', start: '2026-11-24T02:00+09:00', end: null }] };
  assert.ok(!B.at(mixed, '2026-11-24T03:30').stopped.some(x => x.kind === 'incident'));
});

test('線は相手ごと: source.every の 3 回ぶん（15 分おきなら 45 分）、欄が無ければ 15 分', () => {
  const every = (id, read, min) => ({ ...auto(id, id), checked: read, source: { method: 'statuspage', urls: [`https://status.example.com/${id}/api`], every: min } });
  const ps = [
    every('r44', '2026-11-23T17:16:00Z', 15),    // 44 分前 → 確かめられている
    every('r45', '2026-11-23T17:15:00Z', 15),    // ちょうど 45 分前 → 確かめられている
    every('r46', '2026-11-23T17:14:00Z', 15),    // 46 分前 → 確かめられていない
    every('s16', '2026-11-23T17:44:00Z', 5),     // 5 分おきで 16 分前 → 確かめられていない
    { ...auto('d16', 'd16'), checked: '2026-11-23T17:44:00Z' },   // 欄なしで 16 分前 → 確かめられていない
  ];
  const { now } = build([], { partners: ps });
  assert.deepEqual(now.none.partners.map(p => p.id), ['r44', 'r45']);
  assert.deepEqual(now.unconfirmed.map(p => p.id), ['r46', 's16', 'd16']);
});

test('台帳の形をそのまま受ける: { targets }・region null・stops 空・区間の limited を運ぶ', () => {
  const ledger = { version: 1, targets: [
    { ...auto('g', '相手 G'), region: null, stops: [] },
    { ...kurashi({ id: 'kx', name: '相手 X', checked: '2026-11-25', stops: ['ネットバンキング'], extra: [ex('ネットバンキング', '2026-11-29T21:00', '2026-11-30T07:00', { limited: true })] }), region: null },
    { ...kurashi({ id: 'ke', name: '相手 E', checked: '2026-11-25', stops: [] }), region: null },
  ] };
  assert.deepEqual(T.validate(ledger), []);
  const spans = T.upcoming(ledger, NOW);
  assert.ok(spans.length > 0 && spans.every(x => x.limited === true));
  const { now, ahead } = B.build(ledger, spans, '2026-11-29T22:00', '2026-11-29T21:58');   // 日曜 22 時
  assert.deepEqual(now.stopped.map(x => [x.id, x.limited, x.color]), [['kx', true, 'blue']]);
  assert.ok(ahead.items.every(x => x.limited === true));
  assert.deepEqual(now.unconfirmed.map(p => p.id), ['g']);       // 11-29 から見て読めた時刻は古い
  assert.deepEqual(now.none.partners.map(p => p.id), ['ke']);    // stops の無い ledger の相手も「予定なし」
});

test('同じ入力から同じ JSON（バイトまで）。入力の欄の順と並びの順を変えても同じ', () => {
  const a = build(SPANS_BUSY);
  const b = build(SPANS_BUSY);
  assert.equal(B.toJson(a.now), B.toJson(b.now));
  assert.equal(B.toJson(a.ahead), B.toJson(b.ahead));
  const flip = (o) => Object.fromEntries(Object.entries(o).reverse());
  const c = B.build(PARTNERS.map(flip), [...SPANS_BUSY].reverse().map(flip), NOW, NOW_Z);
  assert.equal(B.toJson(c.now), B.toJson(a.now));
  assert.equal(B.toJson(c.ahead), B.toJson(a.ahead));
  assert.ok(B.toJson(a.now).endsWith('}\n'));
});

test('出す字は名前・止まる物・題・URL・日時だけ（notes・規則・出どころの読み方を運ばない）。口に要求を出さない', () => {
  const { now, ahead } = build([...SPANS_BUSY.map(s => ({ ...s, notes: '相手の本文' }))]);
  const s = B.toJson(now) + B.toJson(ahead);
  assert.ok(!s.includes('相手の本文'));
  assert.ok(!s.includes('公式のページを開く'));
  assert.ok(!s.includes('"rules"'));
  const src = readFileSync(SRC, 'utf8');
  assert.ok(!/\bfetch\s*\(|XMLHttpRequest|sendBeacon|WebSocket|import\s*\(/.test(src));
});

test('英語の欄（Q-944・D725）: 台帳に在る時だけ行の末に通す。page_en は url_en、stops_en は同じ順の service_en、くらしは url_lang: ja、しごとは足さない', () => {
  const KE = { ...KA, name_en: 'K Bank', stops_en: ['Online banking', 'ATMs'], page_en: 'https://example.invalid/ka/en' };
  const KF = { ...KN, field_en: 'bank' };
  const { now, ahead } = build(SPANS_BUSY, { partners: [SA, SB, SC, KE, KF, KO] });
  const ka = now.stopped.find(x => x.id === 'ka');
  assert.deepEqual(Object.keys(ka).slice(-4), ['name_en', 'service_en', 'url_en', 'url_lang']);
  assert.equal(ka.service, 'ATM');
  assert.equal(ka.service_en, 'ATMs');
  assert.equal(ka.url_en, 'https://example.invalid/ka/en');
  assert.ok(ahead.items.filter(x => x.id === 'ka' && x.service === 'ネットバンキング').every(x => x.service_en === 'Online banking'));
  assert.deepEqual(now.none.partners.find(p => p.id === 'kn'),
    { id: 'kn', name: '相手 N', column: 'kurashi', field: '銀行', mode: 'ledger', url: 'https://example.invalid/kn', checked: '2026-11-19', field_en: 'bank', url_lang: 'ja' });
  assert.ok(ahead.partners.some(p => p.id === 'ka' && p.name_en === 'K Bank' && !('service_en' in p)));
  // しごとの行と、英語の欄を持たないくらしの行（url_lang だけ）
  const sa = now.stopped.find(x => x.id === 'sa');
  assert.ok(!Object.keys(sa).some(k => /_en$|^url_lang$/.test(k)));
  assert.deepEqual(Object.keys(now.unconfirmed.find(p => p.id === 'ko')).filter(k => /_en$|^url_lang$/.test(k)), ['url_lang']);
  // 英語の欄の無い台帳では、英語の欄は 0（足すのはくらしの url_lang だけ）。stops_en に同じ順の名前が無い止まる物は service_en を持たない
  const plain = build(SPANS_BUSY);
  assert.ok(!/_en"/.test(B.toJson(plain.now) + B.toJson(plain.ahead)));
  const short = build(SPANS_BUSY, { partners: [SA, SB, SC, { ...KA, stops_en: ['Online banking'] }, KN, KO] }).now;
  assert.ok(!('service_en' in short.stopped.find(x => x.id === 'ka')));
});

test('止まる予定の行き先は teishi.js が決めた url のまま（deeplink。D752・Q-989）。http(s) でなければ page', () => {
  const KD = kurashi({ id: 'kd', name: '相手 D', deeplink: true, stops: ['ATM'],
    extra: [{ service: 'ATM', start: '2026-11-28T00:00', end: '2026-11-28T06:00', url: 'https://example.invalid/kd/notice' }] });
  const { ahead } = B.build([KD], T.upcoming([KD], NOW), NOW, READ);
  assert.equal(ahead.items[0].url, 'https://example.invalid/kd/notice');
  const s = { ...T.upcoming([KD], NOW)[0], url: 'javascript:alert(1)' };
  assert.equal(B.build([KD], [s], NOW, READ).ahead.items[0].url, 'https://example.invalid/kd');
});

test('行き先の種類 go（Q-1000・D761・D830）: ledger の行だけ。告知の個別のページは notice、一覧は list、page_top の相手は page。しごとの行には付けない', () => {
  const one = (o) => kurashi({ id: 'kx', name: '相手 X', stops: ['ATM'], extra: [ex('ATM', '2026-11-24T23:30', '2026-11-25T05:00')], ...o });
  const goOf = (o) => {
    const p = one(o);
    const stops = T.upcoming([p], NOW);
    return B.build([SA, p], stops, NOW, NOW_Z).ahead.items.find((x) => x.id === 'kx');
  };
  assert.equal(goOf({ deeplink: true }).go, 'notice');                        // 行き先が区間の url（個別のページ）
  assert.equal(goOf({}).go, 'list');                                          // deeplink が無い → page（お知らせの一覧）
  assert.equal(goOf({ page_top: true }).go, 'page');                          // page がトップ（ゆうちょ銀行の形。D830）
  assert.equal(goOf({ deeplink: true, page_top: true }).go, 'notice');
  assert.equal(goOf({ deeplink: true, page_top: true, extra: [ex('ATM', '2026-11-24T23:30', '2026-11-25T05:00', { url: 'https://example.invalid/a.pdf' })] }).go, 'page');
  const { now } = build(SPANS_BUSY);
  assert.ok(!('go' in now.stopped[0]));                                       // しごと（auto）の行
});

// 台帳の分野 field を、行・相手・確かめられていない相手・リンクだけの相手の全部に通す（画面のジャンルの切り替えが読む。D768・yorozu-plans QUEUE Q-1001）
test('field: 行と相手の 1 行の全部に、台帳の分野がそのまま入る（column の次）', () => {
  const KS = { ...KN, id: 'ks', name: '相手 S', field: '証券' };
  const { now, ahead } = build(SPANS_BUSY, { partners: [...PARTNERS, KS] });
  const fieldOf = Object.fromEntries([...PARTNERS, KS].map((p) => [p.id, p.field]));
  const rows = [...now.stopped, ...ahead.items, ...ahead.partners, ...now.none.partners, ...now.unconfirmed];
  assert.ok(rows.length > 10 && rows.some((x) => x.field === '証券'));
  for (const x of rows) {
    assert.equal(x.field, fieldOf[x.id], x.id);
    assert.deepEqual(Object.keys(x).slice(0, 4), ['id', 'name', 'column', 'field'], x.id);
  }
});

// 相手の 1 行の mode（yorozu-plans D1647・QUEUE Q-1994）: 台帳の値をそのまま field の次に。column と重ならない相手でも台帳の値。予定と障害の行には足さない
test('mode: auto の相手と ledger の相手で、相手の 1 行の mode が台帳の値（field の次）。itemOut の行には無い', () => {
  const KL = { ...auto('sl', '相手 L'), mode: 'ledger', checked: '2026-11-19' };   // しごとの台帳の相手（column と mode が今の並びと違う組）
  const KM = { ...KN, id: 'km', name: '相手 M', mode: 'auto', checked: READ };     // くらしの機械で読む相手
  const ps = [...PARTNERS, KL, KM];
  const { now, ahead } = build(SPANS_BUSY, { partners: ps });
  const modeOf = Object.fromEntries(ps.map((p) => [p.id, p.mode]));
  const rows = [...ahead.partners, ...now.none.partners, ...now.unconfirmed, ...ahead.unconfirmed];
  assert.ok(rows.some((x) => x.mode === 'auto') && rows.some((x) => x.mode === 'ledger'));
  assert.ok(rows.some((x) => x.id === 'sl') && rows.some((x) => x.id === 'km'));
  for (const x of rows) {
    assert.equal(x.mode, modeOf[x.id], x.id);
    assert.deepEqual(Object.keys(x).slice(0, 5), ['id', 'name', 'column', 'field', 'mode'], x.id);
  }
  assert.equal(rows.find((x) => x.id === 'sl').mode, 'ledger');
  assert.equal(rows.find((x) => x.id === 'km').mode, 'auto');
  const items = [...now.stopped, ...now.otherRegions, ...ahead.items];
  assert.ok(items.length > 0 && items.every((x) => !('mode' in x)));
  assert.equal(now.version, 1);
  assert.equal(ahead.version, 1);
});

// 台帳の欄 no_ok（yorozu-plans D1780・QUEUE Q-2124）: true の相手の 1 行だけ mode の次に no_ok: true。欄の無い相手・true でない値の相手の 1 行は前と同じ。予定と障害の行には足さない
test('no_ok: true の相手の 1 行だけ mode の次に no_ok: true。ほかの相手と区間の行はバイトまで前と同じ', () => {
  const SN = { ...auto('sn', '相手 S'), no_ok: true };
  const SF = { ...auto('sf', '相手 F'), no_ok: 'true' };   // true でない値は通さない
  const busy = [...SPANS_BUSY, inc({ service: 'sn', id: 'n1', impact: 'unknown', title: 'Degraded' })];
  for (const spans of [SPANS_BUSY, busy]) {
    const a = build(spans, { partners: [...PARTNERS, SN, SF] });
    const b = build(spans, { partners: [...PARTNERS, { ...SN, no_ok: undefined }, { ...SF, no_ok: undefined }] });
    const rows = (d) => [...d.ahead.partners, ...d.now.none.partners, ...d.now.unconfirmed];
    const sn = rows(a).filter((x) => x.id === 'sn');
    assert.ok(sn.length > 0);
    for (const x of sn) assert.deepEqual(Object.keys(x).slice(0, 7), ['id', 'name', 'column', 'field', 'mode', 'no_ok', 'url'], 'sn');
    for (const x of sn) assert.equal(x.no_ok, true);
    assert.ok(rows(a).filter((x) => x.id !== 'sn').every((x) => !('no_ok' in x)));
    // no_ok の欄を外すと、2 つの JSON はバイトまで同じ（欄の無い相手の出力は変わらない）
    const drop = (d) => JSON.parse(JSON.stringify(d), (k, v) => (k === 'no_ok' ? undefined : v));
    assert.equal(B.toJson(drop(a.now)), B.toJson(b.now));
    assert.equal(B.toJson(drop(a.ahead)), B.toJson(b.ahead));
    assert.ok([...a.now.stopped, ...a.ahead.items].every((x) => !('no_ok' in x)));
  }
});

// 地域（yorozu-plans QUEUE Q-1289・Q-1257 の (4)(5)、D1095・D1106・D1142）: 相手の行の japan に無い地域の区間は stopped に出さず otherRegions へ。
// 地域の無い区間はいつも stopped。発表なし・nothing は stopped の側だけで決める。version は 1 のまま
test('地域: japan に無い地域は otherRegions、japan の地域と地域の無い件は stopped。符号は題の次、version 1', () => {
  const AW = { ...auto('aw', '相手 W'), field: 'クラウド・開発の基盤', japan: ['jp-east-1'] };
  const rg = (id, regionCode) => inc({ service: 'aw', id, impact: 'unknown', serviceCode: 'svc', regionCode });
  const { now } = build([rg('far', 'xx-west-1'), rg('home', 'jp-east-1'), rg('all', null)], { partners: [AW, SA] });
  assert.equal(now.version, 1);
  assert.deepEqual(now.stopped.map((x) => x.regionCode), [null, 'jp-east-1']);
  assert.deepEqual(now.otherRegions.map((x) => x.regionCode), ['xx-west-1']);
  assert.deepEqual(Object.keys(now.stopped[0]).slice(0, 8), ['id', 'name', 'column', 'field', 'service', 'title', 'serviceCode', 'regionCode']);
  assert.deepEqual(Object.keys(now).slice(0, 6), ['version', 'at', 'ingestedAt', 'ingestOld', 'stopped', 'otherRegions']);
  // 地域の外の件だけの相手は、既定の見え方では区間が無いので「発表なし」に入り、nothing も立つ
  const only = build([rg('far', 'xx-west-1')], { partners: [AW, SA] }).now;
  assert.deepEqual(only.stopped, []);
  assert.equal(only.otherRegions.length, 1);
  assert.equal(only.nothing, true);
  assert.deepEqual(only.none.partners.map((p) => p.id), ['aw', 'sa']);
  // 符号を持たない区間には欄を足さない（ほかの相手の行の形は変わらない）
  assert.ok(!('regionCode' in build(SPANS_BUSY).now.stopped[0]));
  assert.deepEqual(build(SPANS_BUSY).now.otherRegions, []);
  // 取り込みが古い間は、ほかの地域も出さない（機械で取る相手の行）
  assert.deepEqual(build([rg('far', 'xx-west-1')], { partners: [AW, SA], ing: '2026-11-23T17:00:00.000Z' }).now.otherRegions, []);
});

// 止まった単位（yorozu-plans QUEUE Q-1435、D1225・D1231）: units（名前の並び）・sites（拠点の数）を持つ区間だけ、符号の次に 2 つの欄。無い区間の行の形は変えない
test('単位: units・sites を持つ区間だけ欄が付き、並びのまま。無い区間・空の並び・0 の拠点は欄を足さない', () => {
  const u = (id, o) => inc({ service: 'sa', id, ...o });
  const { now } = build([
    u('one', { units: ['単位 1'] }),
    u('two', { units: ['単位 2', '単位 1'], start: '2026-11-23T17:01:00.000Z' }),
    u('site', { units: [], sites: 3, start: '2026-11-23T17:02:00.000Z' }),
    u('mix', { units: ['単位 3', 7, ''], sites: 2, start: '2026-11-23T17:03:00.000Z' }),
    u('none', { units: [], sites: 0, start: '2026-11-23T17:04:00.000Z' }),
    u('bare', { start: '2026-11-23T17:05:00.000Z' }),
  ], { partners: [SA] });
  const rows = now.stopped;
  assert.equal(rows.length, 6);
  const pick = (start) => rows.find((x) => x.start === T.toJst(Date.parse(start)));
  assert.deepEqual([pick('2026-11-23T17:00:00.000Z').units, pick('2026-11-23T17:00:00.000Z').sites], [['単位 1'], 0]);
  assert.deepEqual(pick('2026-11-23T17:01:00.000Z').units, ['単位 2', '単位 1']);
  assert.deepEqual([pick('2026-11-23T17:02:00.000Z').units, pick('2026-11-23T17:02:00.000Z').sites], [[], 3]);
  assert.deepEqual([pick('2026-11-23T17:03:00.000Z').units, pick('2026-11-23T17:03:00.000Z').sites], [['単位 3'], 2]);
  assert.ok(!('units' in pick('2026-11-23T17:04:00.000Z')) && !('sites' in pick('2026-11-23T17:04:00.000Z')));
  assert.ok(!('units' in pick('2026-11-23T17:05:00.000Z')));
  assert.deepEqual(Object.keys(pick('2026-11-23T17:00:00.000Z')).slice(4, 8), ['service', 'title', 'units', 'sites']);
  // 単位を持たない区間の行は、前と 1 字も違わない
  assert.ok(!('units' in build(SPANS_BUSY).now.stopped[0]));
});

// 地域の並び regions（yorozu-plans QUEUE Q-2070、D1527・D1534・D1710・D1732）: 相手の行が japan を持つ時だけ、regions のどれか 1 つが日本に当たる区間を既定の見え方に。
// 日本に当たる: code が japan に在る（Google Cloud）・code が 'global'・name が ', Japan - (' を含む（Cloudflare。japan は空の並び）。regions の無い区間はいつも既定の見え方
const GC = { ...auto('gc', '相手 G'), field: 'クラウド・開発の基盤', japan: ['asia-northeast1', 'asia-northeast2'] };
const CF = { ...auto('cf', '相手 F'), field: 'クラウド・開発の基盤', japan: [] };
const ZM = auto('zm', '相手 Z');   // japan を持たない相手
const R = {
  tokyo: { code: 'asia-northeast1', name: 'Tokyo (asia-northeast1)' },
  london: { code: 'europe-west2', name: 'London (europe-west2)' },
  global: { code: 'global', name: 'Global' },
  iowa: { code: 'us-central1', name: 'Iowa (us-central1)' },
  osaka: { code: 'asia-northeast2', name: 'Osaka (asia-northeast2)' },
  nrt: { code: 'NRT', name: 'Tokyo, Japan - (NRT)' },
  hkg: { code: 'HKG', name: 'Hong Kong - (HKG)' },
  fra: { code: 'FRA', name: 'Frankfurt, Germany - (FRA)' },
};
// 5 つの場合: 日本に当たる・当たらない・global・複数のうち 1 つが日本・regions 無し
const CASES = [
  ['jp', 'gc', [R.tokyo], true], ['far', 'gc', [R.london], false], ['glob', 'gc', [R.global], true],
  ['multi', 'gc', [R.iowa, R.london, R.osaka], true], ['bare', 'gc', undefined, true],
  ['cjp', 'cf', [R.nrt], true], ['cfar', 'cf', [R.hkg], false], ['cmulti', 'cf', [R.fra, R.nrt], true], ['cbare', 'cf', undefined, true],
];
const regionSpans = (kind, start, end) => CASES.map(([id, service, regions], i) =>
  inc({ service, id, impact: 'minor', kind, start: new Date(Date.parse(start) + i * 60000).toISOString(), end, ...(regions ? { regions } : {}) }));
const homeIds = CASES.filter((c) => c[3]).map((c) => c[0]);
const farIds = CASES.filter((c) => !c[3]).map((c) => c[0]);
const idsOf = (rows) => rows.map((x) => CASES[(Date.parse(x.start.replace("+09:00", ":00+09:00")) - Date.parse("2026-11-23T17:00:00.000Z")) / 60000][0]);

test('地域の並び（いま・障害）: japan を持つ相手は、日本・global・複数のうち 1 つが日本・regions 無しが stopped、ほかは otherRegions', () => {
  const { now } = build(regionSpans('incident', '2026-11-23T17:00:00.000Z', null), { partners: [GC, CF] });
  assert.deepEqual(idsOf(now.stopped).sort(), [...homeIds].sort());
  assert.deepEqual(idsOf(now.otherRegions).sort(), [...farIds].sort());
  // regions は行に通す（単位の次。在る時だけ）。並びは公式のまま
  const multi = now.stopped.find((x) => x.start === '2026-11-24T02:03+09:00');
  assert.deepEqual(multi.regions, [R.iowa, R.london, R.osaka]);
  assert.ok(!('regions' in now.stopped.find((x) => x.start === '2026-11-24T02:04+09:00')));
  assert.deepEqual(Object.keys(multi).slice(4, 8), ['service', 'title', 'regions', 'kind']);
});

test('地域の並び（予定・ahead）: 同じ決まりで、既定の見え方の予定は items、ほかの地域の予定は otherRegions。at の others', () => {
  const { now, ahead } = build(regionSpans('planned', '2026-11-25T17:00:00.000Z', '2026-11-25T20:00:00.000Z'), { partners: [GC, CF] });
  const startOf = (x) => (Date.parse(x.start.replace('+09:00', ':00+09:00')) - Date.parse('2026-11-25T17:00:00.000Z')) / 60000;
  assert.deepEqual(ahead.items.map((x) => CASES[startOf(x)][0]).sort(), [...homeIds].sort());
  assert.deepEqual(ahead.otherRegions.map((x) => CASES[startOf(x)][0]).sort(), [...farIds].sort());
  assert.deepEqual(Object.keys(ahead).slice(0, 7), ['version', 'from', 'until', 'ingestedAt', 'items', 'otherRegions', 'partners']);
  assert.deepEqual(now.otherRegions, []);
  // 日時で見る: ほかの地域の予定は others、stopped は既定の見え方だけ。「発表なし」は stopped の側だけで決める
  const r = B.at(ahead, '2026-11-26T03:30');
  assert.deepEqual(r.stopped.length, homeIds.length);
  assert.deepEqual(r.others.length, farIds.length);
  // ほかの地域の予定しかない相手は、既定の見え方では「発表なし」（いまの障害と同じ）
  const far = build([inc({ service: 'cf', id: 'only', kind: 'planned', start: '2026-11-25T17:00:00.000Z', end: '2026-11-25T20:00:00.000Z', regions: [R.hkg] })], { partners: [CF] });
  assert.deepEqual([far.ahead.items, far.ahead.otherRegions.length, far.now.none.partners.map((p) => p.id)], [[], 1, ['cf']]);
});

test('地域の並び: japan を持たない相手は regions が在っても今のまま出す。regions の形の崩れは落とし、名前が無ければ符号', () => {
  const { now, ahead } = build([
    inc({ service: 'zm', id: 'z1', regions: [R.hkg] }),
    inc({ service: 'zm', id: 'z2', kind: 'planned', start: '2026-11-25T17:00:00.000Z', end: '2026-11-25T20:00:00.000Z', regions: [R.fra] }),
  ], { partners: [ZM] });
  assert.deepEqual([now.stopped.length, now.otherRegions.length, ahead.items.length, ahead.otherRegions.length], [1, 0, 1, 0]);
  assert.deepEqual(now.stopped[0].regions, [R.hkg]);
  const odd = build([inc({ service: 'gc', id: 'o1', regions: [null, { code: '' }, { code: 7 }, { code: 'asia-northeast1' }, 'x'] })], { partners: [GC] }).now;
  assert.deepEqual(odd.stopped[0].regions, [{ code: 'asia-northeast1', name: 'asia-northeast1' }]);
  // 形の崩れだけの並びは「regions 無し」と同じ（いつも出す）、空の並びも同じ
  const junk = build([inc({ service: 'gc', id: 'o2', regions: [null, { name: 'x' }] }), inc({ service: 'gc', id: 'o3', start: '2026-11-23T17:01:00.000Z', regions: [] })], { partners: [GC] }).now;
  assert.deepEqual([junk.stopped.length, junk.otherRegions.length], [2, 0]);
  assert.ok(junk.stopped.every((x) => !('regions' in x)));
  // regionCode 1 つの読み方（Q-1289）は、regions の無い区間でそのまま
  const aw = { ...auto('aw', '相手 W'), japan: ['jp-east-1'] };
  const q = build([inc({ service: 'aw', id: 'a', serviceCode: 's', regionCode: 'xx-west-1' })], { partners: [aw] }).now;
  assert.deepEqual([q.stopped.length, q.otherRegions.length], [0, 1]);
});
