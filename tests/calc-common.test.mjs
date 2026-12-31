// 道具をまたいで使う計算の正本（tools/common/calc/、yorozu-plans D484・企画書 102 の 4 章）の門:
// (1) 同値性: 正本に同じ入力を通した出力が、移す前の元のファイルの出力（tests/fixtures/calc-before.json）と同じ（1 円も変わらない）
// (2) sync-common.mjs --calc が写しを置き、--check が違いを落とす（一時のフォルダで。隣の repo の作業コピーは読まない）
//     写しが正本と同じことは、ここでは見ない。順は「正本が先」で、正本を変えた枝では隣の写しがまだ古いため（yorozu-plans Q-463）。
//     見るのは 2 か所: 写しの枝のマージの時（yorozu-plans の merge.ps1 の calc-copies）と、配信の前（yorozu-plans の tools/deploy/check.ps1）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { join, basename } from 'node:path';
import { tmpdir } from 'node:os';
import { createHash } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { CALC, calcCopy, calcHeader, master } from '../tools/sync-common.mjs';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const CALC_DIR = join(ROOT, 'tools', 'common', 'calc');
const require = createRequire(import.meta.url);
const lf = (t) => t.replace(/\r\n/g, '\n');

// 正本を読み込む。正本の中の require('./x.js') は配り先の名なので、同じ repo の CALC の行から正本に引き直す
function load(master, seen = new Map(), patch = (t) => t) {
  if (seen.has(master)) return seen.get(master);
  const repo = CALC.find(c => c.master === master).repo;
  const module = { exports: {} };
  const req = (name) => {
    const row = CALC.find(c => c.repo === repo && basename(c.to) === basename(name));
    assert.ok(row, `${master} が読む ${name} が CALC の表に無い`);
    return load(row.master, seen);
  };
  vm.runInNewContext(patch(readFileSync(join(CALC_DIR, master), 'utf8')), { module, require: req }, { filename: master });
  seen.set(master, module.exports);
  return module.exports;
}

// 出典の欄は値ではないので比べない: 満額の行の source・url・checked は外し、表全体の確認日 CHECKED は移す前の値（2026-09-25）に置いて比べる
// （calc-before.json は移す前の出力の写しで、CHECKED を含む。CHECKED は出典を開き直すたびに変わる。2026-11-11、Q-162）
const CHECKED_BEFORE = '2026-09-25';
// 移した後に足した加給年金の値と出典（2026-12-22、Q-2342）も外して比べる
const PENSION_ADDED_SOURCES = ['kakyu', 'kakyuMinaoshi', 'kakyuKeika'];
const withoutSourceOf = (V) => { const m = { ...V.mangaku }; for (const k of ['source', 'url', 'checked']) delete m[k]; const { kakyu, ...rest } = V; return { ...rest, CHECKED: CHECKED_BEFORE, mangaku: m, SOURCES: V.SOURCES.filter((s) => !PENSION_ADDED_SOURCES.includes(s.key)) }; };

// 改定カレンダーに移した後で足したもの（行・ツール・出典の where の書き足し）は外して比べる。今ある行の値は 1 つも変えていない。
// 足すたびにここへ書き、where は移す前の文で始まることを確かめてから移す前の文に戻す（2026-11-12、Q-196 ふるさと納税の上限）
const KAITEI_ADDED = {
  items: ['2027-01-furusato', '2027-01-kyugen', '2027-01-nenkin280', '2027-01-aoiro', '2027-01-okuchoe', '2027-03-otc', '2027-04-kintowari', '2027-04-menzeiten', '2027-04-kokunen', '2027-04-shokuhin', '2027-04-shugyosha', '2029-04-shokuhin'],
  tools: ['gensen', 'kyuyoGensen', 'shobyo', 'tedori'],
  sources: ['mhlwKyugen', 'hikisageQa', 'hikisageLaw', 'taiko9', 'chiho202704', 'kokuho202704', 'mhlwSelf', 'kokunenHokenryo9', 'kokunenZenno', 'kokunenZennoHyo', 'kyokaiNinkei9', 'kenpo202704', 'mhlwOtc', 'mhlwOtcChirashi', 'otcKogaku', 'otcZei'],
  // 毎年の行: 令和9年度の額（2026-12-30、Q-2736）を書き足した国民年金保険料の行は移す前の字に戻し、協会けんぽの上限と平均額の 2 行は外して比べる
  yearlyBefore: { title: '国民年金保険料の額（令和8年度は月17,920円）と、国民年金の脱退一時金の額の表', src: ['kokunenHokenryo'] },
  // 今ある行に対象の追加を書き足した（2026-12-26、Q-2664）。題と what が移す前の字で始まることを確かめて、移す前の字に戻して比べる
  itemBefore: {
    '2027-01-self': { title: 'セルフメディケーション税制の延長', what: 'スイッチOTC医薬品は期限なし、それ以外の対象医薬品は2031年12月31日まで対象に（令和9年分から）', src: ['sochi2027'] },
  },
  // 道具の後ろの括弧を、その道具が今どの年の分・どの額で計算するかの字に替えた（2026-12-29、Q-2696・D2322）。字は値ではないので、移す前の字に戻して比べる
  noteBefore: {
    '2026-08-ikukyu': { ikukyu: '2026-08-01〜2027-07-31 の額で計算する' },
    '2027-01-bouei': { nenmatsu: '令和9年分を足すときに確かめる', iryohi: '令和9年分を足すときに確かめる' },
    '2027-01-hitorioya': { nenmatsu: '令和9年分を足すときに入れる（令和8年分は35万円）' },
    '2027-01-self': { iryohi: '令和9年分を足すときに入れる' },
    '2027-09-jogen68': { dattai: '今の等級表は2027年8月の最終月まで。この日から新しい表を入れる', ikukyu: '社会保険料の免除額の目安の上限（今は65万円）を直す' },
    '2028-01-kiso': { nenmatsu: '令和10年分を足すときに入れる' },
    '2028-01-hitorioya': { juminzei: '令和10年度分を足すときに入れる' },
    '2028-09-jogen71': { dattai: '等級表を入れ替える', ikukyu: '免除額の目安の上限を直す' },
    '2029-09-jogen75': { dattai: '等級表を入れ替える', ikukyu: '免除額の目安の上限を直す' },
  },
  // 法律の成立で書き換えた出典と、施行日の決まった行へ移した案（2026-12-22、Q-2281 飲食料品の消費税1%）は、移す前の字に戻して比べる
  sourceBefore: {
    hikisage: { where: '「飲食料品に係る２年間の消費税率引下げ」／「なお、内容については、今後、法案が国会に提出され、審議を経た上で可決・成立した場合のものです。」' },
    hikisageLeaflet: { label: '国税庁 リーフレット「飲食料品に係る２年間の消費税率引下げについて」（令和８年９月、PDF）', where: '飲食料品の税率を令和9年4月1日から令和11年3月31日まで1%にする案。「法案が国会に提出され、審議を経た上で可決・成立した場合のもの」' },
  },
  pendingBefore: [
    { status: '法案（未成立）', cat: 'zei', title: '飲食料品の消費税率を1%に（2027年4月1日〜2029年3月31日の案）', what: '2026年9月15日に大綱が閣議決定された段階で、法律は成立していない', tools: [{ key: 'invoice', note: '飲食料品（軽減税率）は扱っていない' }], src: ['hikisage', 'hikisageLeaflet'] },
  ],
  whereBefore: {
    mhlwKenpo8: '出産の標準的な費用の給付体系の見直し（現物給付化・全妊婦への現金給付）は「公布後２年以内に政令で定める日」。公布は令和8年6月5日',
    shotoku2027: '81条 ひとり親控除 35万円→38万円',
    chiho2027: '292条 同一生計配偶者・扶養親族の合計所得金額 58万円→62万円以下',
    sochi2027: '41条の17 セルフメディケーション税制: スイッチOTC医薬品は平成29年1月1日以後（期限なし）、それ以外は令和13年12月31日まで',
  },
};
const withoutAddedKaitei = (V) => ({
  ...V,
  SOURCES: V.SOURCES.filter((s) => !KAITEI_ADDED.sources.includes(s.key)).map((s) => {
    if (KAITEI_ADDED.sourceBefore[s.key]) { const { checked, ...rest } = s; return { ...rest, ...KAITEI_ADDED.sourceBefore[s.key] }; }
    const w = KAITEI_ADDED.whereBefore[s.key];
    if (w === undefined) return s;
    assert.ok(s.where.startsWith(w), `${s.key} の where が移す前の文で始まらない`);
    const { checked, ...rest } = s;
    return { ...rest, where: w };
  }),
  TOOLS: Object.fromEntries(Object.entries(V.TOOLS).filter(([k]) => !KAITEI_ADDED.tools.includes(k))),
  YEARLY: V.YEARLY.filter((y) => !y.src.includes('kyokaiNinkei9'))
    .map((y) => (y.src.includes('kokunenHokenryo9') ? { ...y, ...KAITEI_ADDED.yearlyBefore } : y)),
  PENDING: [...KAITEI_ADDED.pendingBefore, ...V.PENDING.filter((p) => !p.draft)],   // 税制改正大綱の案（2026-12-24、Q-2599）は後から足した
  ITEMS: V.ITEMS.filter((i) => !KAITEI_ADDED.items.includes(i.id))
    .map((i) => {
      const before = KAITEI_ADDED.itemBefore[i.id];
      if (before) for (const k of ['title', 'what']) assert.ok(i[k].startsWith(before[k]), `${i.id} の ${k} が移す前の字で始まらない`);
      const note = KAITEI_ADDED.noteBefore[i.id] || {};
      for (const k of Object.keys(note)) assert.ok(i.tools.some((t) => t.key === k), `${i.id} に道具 ${k} が無い`);
      return { ...i, ...before, tools: i.tools.filter((t) => !KAITEI_ADDED.tools.includes(t.key)).map((t) => (note[t.key] ? { ...t, note: note[t.key] } : t)) };
    }),
});

test('同値性: 正本の出力は、移す前の元のファイルの出力と同じ（451 件。住宅ローン・年金の繰上げ繰下げ・改定カレンダー・学年・厄年）', () => {
  const cases = require('./fixtures/calc-cases.cjs');
  const before = JSON.parse(readFileSync(join(ROOT, 'tests', 'fixtures', 'calc-before.json'), 'utf8'));
  const G = load('gakunen.js'), Y = load('yakudoshi.js');
  const out = cases({
    loan: load('loan.js'),
    // 移した後（2026-11-05、yorozu-plans 7.189 の続き 3）に満額の行へ足した出典の欄（source・url・checked）は値ではないので、外して比べる。値は 1 つも変えていない
    pension: Object.assign({}, load('pension.js'), { __values: withoutSourceOf(load('pension-values.js')) }),
    // 改定カレンダーの CHECKED は .ics の DTSTAMP などに出るので、読み込む前に移す前の値に置く（2026-11-12、Q-169）
    // 移した後に足した行などは withoutAddedKaitei で外す（Q-196）
    kaitei: withoutAddedKaitei(load('kaitei-data.js', new Map(), (t) => t.replace(/var CHECKED = '[^']*'/, `var CHECKED = '${CHECKED_BEFORE}'`)
      // 道具の名（ページの h1 と揃える）も値ではないので、移す前の名に置いて比べる
      .replace("invoice: { name: 'インボイスの消費税（2割特例の後）'", "invoice: { name: '2割特例の終了後の消費税'"))),
    // 修業年限の checked も出典の欄で値ではないので、移す前の値に置いて比べる（条文を開き直すたびに変わる。2026-11-21、Q-623）
    gakunen: Object.assign({}, G, { __K: { ...G.VALUES,
      schoolLength: { ...G.VALUES.schoolLength, checked: CHECKED_BEFORE },
      gradSchoolLength: { ...G.VALUES.gradSchoolLength, checked: CHECKED_BEFORE } } }),
    yakudoshi: Object.assign({}, Y, { __K: Y.VALUES }),
  });
  const got = {};
  for (const k of Object.keys(out)) got[k] = createHash('sha256').update(JSON.stringify(out[k])).digest('hex').slice(0, 16);
  assert.equal(Object.keys(before).length, 451);
  assert.deepEqual(got, before);
});

test('CALC の表: 正本はどれも表に行があり、表の正本はどれもある。配り先は repo の中で重ならない', () => {
  const masters = ['loan.js', 'pension.js', 'pension-values.js', 'kaitei-data.js', 'gakunen.js', 'yakudoshi.js', 'teishi.js', 'infra-board.js', 'infra-koyomi.js', 'meibo.js'];
  for (const m of masters) {
    assert.ok(existsSync(join(CALC_DIR, m)), m);
    assert.ok(CALC.some(c => c.master === m), m);
  }
  for (const c of CALC) assert.ok(masters.includes(c.master), c.master);
  const keys = CALC.map(c => c.repo + '/' + c.to);
  assert.equal(new Set(keys).size, keys.length);
  for (const m of masters) assert.match(calcCopy(m), /^\/\/ 生成物。正本は youheioonuki\.github\.io の tools\/common\/calc\//);
});

test('sync-common.mjs --calc は CALC の表の場所に写しを置き、--check は手で直した写しを落とす', () => {
  const tmp = mkdtempSync(join(tmpdir(), 'calc-'));
  try {
    const repo = join(tmp, 'loan-sim');
    mkdirSync(repo);
    execFileSync('git', ['init', '-q'], { cwd: repo });
    writeFileSync(join(repo, 'style.css'), '/* x */\n' + master() + '\n');   // --check は印のある css が無いフォルダを「なし」で落とすので、正本の印を置く
    const tool = join(ROOT, 'tools', 'sync-common.mjs');
    const run = (...a) => spawnSync(process.execPath, [tool, ...a], { encoding: 'utf8' });
    let r = run('--calc', repo);
    assert.equal(r.status, 0, r.stdout + r.stderr);
    assert.equal(readFileSync(join(repo, 'calc.js'), 'utf8'), calcCopy('loan.js'));
    assert.ok(calcCopy('loan.js').startsWith(calcHeader('loan.js')));
    r = run('--check', repo);
    assert.equal(r.status, 0, r.stdout + r.stderr);
    writeFileSync(join(repo, 'calc.js'), calcCopy('loan.js').replace('var CAP = 1.25;', 'var CAP = 1.3;'));
    r = run('--check', repo);
    assert.equal(r.status, 1);
    assert.match(r.stdout, /違う .*calc\.js（計算の写しが正本 tools\/common\/calc\/loan\.js と違う/);
    r = run('--calc', repo);
    assert.equal(r.status, 0);
    assert.equal(run('--check', repo).status, 0);
    // repo の最上位でないフォルダには置かない
    mkdirSync(join(repo, 'sub'));
    assert.equal(run('--calc', join(repo, 'sub')).status, 1);
  } finally { rmSync(tmp, { recursive: true, force: true }); }
});

test('infra-dashboard（枠を持たない repo。Q-799）: --calc が site/calc/ に 2 本を置き（画面と Worker が読む 1 か所。D661）、写し同士で読み合え、--check は枠が無くても写しだけを見る', () => {
  const tmp = mkdtempSync(join(tmpdir(), 'calc-'));
  try {
    const repo = join(tmp, 'infra-dashboard');
    mkdirSync(repo);
    execFileSync('git', ['init', '-q'], { cwd: repo });
    const tool = join(ROOT, 'tools', 'sync-common.mjs');
    const run = (...a) => spawnSync(process.execPath, [tool, ...a], { encoding: 'utf8' });
    let r = run('--calc', repo);
    assert.equal(r.status, 0, r.stdout + r.stderr);
    for (const m of ['teishi.js', 'infra-board.js']) assert.equal(readFileSync(join(repo, 'site', 'calc', m), 'utf8'), calcCopy(m));
    assert.equal(existsSync(join(repo, 'src')), false);   // 写しを 2 か所に置かない（D661）
    // 写しの infra-board.js は、隣の写しの teishi.js を require('./teishi.js') で読む
    const B = createRequire(join(repo, 'site', 'calc', 'x.js'))('./infra-board.js');
    assert.equal(typeof B.build, 'function');
    r = run('--check', repo);
    assert.equal(r.status, 0, r.stdout + r.stderr);
    writeFileSync(join(repo, 'site', 'calc', 'teishi.js'), calcCopy('teishi.js') + '// 手で直した\n');
    r = run('--check', repo);
    assert.equal(r.status, 1);
    assert.match(r.stdout, /違う .*teishi\.js（計算の写しが正本 tools\/common\/calc\/teishi\.js と違う/);
    // 枠を持たない repo の扱いは FRAMELESS の repo（infra-dashboard・yorozu-cron）だけ（ほかの repo は枠が無ければ今のまま落とす）
    const other = join(tmp, 'loan-sim');
    mkdirSync(other);
    execFileSync('git', ['init', '-q'], { cwd: other });
    assert.equal(run('--calc', other).status, 0);
    assert.equal(run('--check', other).status, 1);
  } finally { rmSync(tmp, { recursive: true, force: true }); }
});

test('yorozu-cron（枠を持たない repo。yorozu-plans Q-1011・Q-1707）: --calc が src/calc/ に 3 本を置き、写し同士で読み合え、--check は写しだけを見る', () => {
  const tmp = mkdtempSync(join(tmpdir(), 'calc-'));
  try {
    const repo = join(tmp, 'yorozu-cron');
    mkdirSync(repo);
    execFileSync('git', ['init', '-q'], { cwd: repo });
    const tool = join(ROOT, 'tools', 'sync-common.mjs');
    const run = (...a) => spawnSync(process.execPath, [tool, ...a], { encoding: 'utf8' });
    let r = run('--calc', repo);
    assert.equal(r.status, 0, r.stdout + r.stderr);
    for (const m of ['teishi.js', 'infra-board.js', 'infra-koyomi.js']) assert.equal(readFileSync(join(repo, 'src', 'calc', m), 'utf8'), calcCopy(m));
    const B = createRequire(join(repo, 'src', 'calc', 'x.js'))('./infra-board.js');
    assert.equal(typeof B.build, 'function');
    r = run('--check', repo);
    assert.equal(r.status, 0, r.stdout + r.stderr);
    writeFileSync(join(repo, 'src', 'calc', 'infra-board.js'), calcCopy('infra-board.js') + '// 手で直した\n');
    assert.equal(run('--check', repo).status, 1);
  } finally { rmSync(tmp, { recursive: true, force: true }); }
});

test('check-site の計算の写しの突き合わせは、本館に乗らない repo（FRAMELESS）を数えない（yorozu-plans D649）', () => {
  const src = readFileSync(join(ROOT, 'tools', 'check-site.mjs'), 'utf8');
  const block = src.slice(src.indexOf("await import('./sync-common.mjs')") - 200, src.indexOf('計算の写し: ${CALC.length}'));
  assert.match(block, /FRAMELESS/);
  assert.match(block, /\.filter\(\(c\) => !FRAMELESS\.includes\(c\.repo\)\)/);
});
