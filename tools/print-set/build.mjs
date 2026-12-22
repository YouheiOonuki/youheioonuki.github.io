// 無料の印刷物のセット（yorozu-plans ROADMAP 7.46 の K173 と 7.47 の 2、企画書 91）を 1 冊の PDF にする。
// 既存の生成器（脳トレ・ビンゴカード・季語・冷蔵庫の紙）を Playwright で開いて画面の操作どおりに設定し、印刷の形のまま PDF にして、pdf-lib でつなぐ。
// 1 枚目はスマホでかざす QR の紙（冷蔵庫に貼る紙の生成器 /otasuke/reizoko/ の「QR の紙」）。脳トレの答えは末尾にまとめる。問題は毎回ちがうので、出来た PDF をそのままコミットする。
//
//   node tools/print-set/build.mjs [--month 2026-12] [--out print/noutore-reku-2026-12.pdf]
// --month は塗り絵カレンダーの始まりの月・季語の季節・載せる行事の語・冷蔵庫の予定表の日付（month.mjs）・PDF の題（既定 2026-11）。--out の既定は print/noutore-reku-<月>.pdf。
//
// Playwright はこのリポジトリの依存に入れていない（公開物に入らない道具）。NODE_PATH が在ればそこから、無ければ %USERPROFILE%\.yorozu\pw\node_modules から読む（yorozu-plans D1182）。
// 隣に otasuke・bingo・henkan・nittei-kouho（祝日の表）の作業用クローンが要る（Claude\Projects の並び）。別の作業コピーから動かすときは PROJECTS にその場所を渡す。
import { createRequire } from 'node:module';
import { homedir } from 'node:os';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { servePath } from './serve-path.mjs';
import { kigoSheets, clockOf, firstDay, holidayMarks, WORD_TABLES } from './month.mjs';

const require = createRequire(import.meta.url);
const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../..');
const PROJECTS = process.env.PROJECTS || path.resolve(ROOT, '..');
const { chromium } = (process.env.NODE_PATH ? require : createRequire(path.join(homedir(), '.yorozu', 'pw', 'node_modules', 'x.js')))('playwright');
const { PDFDocument } = require(path.join(PROJECTS, 'henkan/vendor/pdf-lib/pdf-lib.min.js'));

const arg = (name, dflt) => (process.argv.includes(name) ? process.argv[process.argv.indexOf(name) + 1] : dflt);
const MONTH = arg('--month', '2026-11');
const out = path.join(ROOT, arg('--out', `print/noutore-reku-${MONTH}.pdf`));
const PORT = 8790;
// 語の表は、その月に来ない行事の語を外して読ませる
const words = Object.fromEntries(WORD_TABLES.map(({ file, name, filter }) => [`/otasuke/${file}`, `window.${name} = ${JSON.stringify(filter(require(path.join(PROJECTS, 'otasuke', file)), MONTH))};`]));
const marks = holidayMarks(MONTH, require(path.join(PROJECTS, 'nittei-kouho/constants.js')));

// /<リポジトリ>/… を Claude\Projects\<リポジトリ>\… に。配るのは使う 3 つのリポジトリの中だけで、待つのは 127.0.0.1 だけ
// （K191 段 2: 全部の口で待ち、Projects の全体と ../ の先まで配っていたので、組み立ての間は LAN から鍵や私的な repo が読めた）
const HOSTS = [`127.0.0.1:${PORT}`, `localhost:${PORT}`];
const types = { '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2' };
const refused = [];
const server = http.createServer((q, r) => {
  const f = HOSTS.includes(q.headers.host) ? servePath(PROJECTS, q.url) : null;
  if (!f) { refused.push(q.url); r.writeHead(403); r.end(); return; }
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': types[path.extname(f)] || 'text/html; charset=utf-8' }); r.end(d); });
}).listen(PORT, '127.0.0.1');
const BASE = `http://127.0.0.1:${PORT}`;

const browser = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});

/** ページを開き、setup で画面を操作し、印刷の形で PDF にする（外への通信は止める） */
async function pdfOf(url, setup, clock) {
  const ctx = await browser.newContext({ viewport: { width: 1000, height: 1400 }, timezoneId: 'Asia/Tokyo' });
  const page = await ctx.newPage();
  if (clock) await page.clock.setFixedTime(clock);
  const errs = [];
  page.on('pageerror', (e) => errs.push(String(e)));
  await page.route('**/*', (r) => {
    const u = r.request().url();
    if (!u.startsWith(BASE)) return r.abort();
    const js = words[new URL(u).pathname];
    return js ? r.fulfill({ contentType: 'text/javascript; charset=utf-8', body: js }) : r.continue();
  });
  await page.goto(BASE + url);
  if (setup) await setup(page);
  await page.waitForTimeout(600);
  await page.emulateMedia({ media: 'print' });
  await page.evaluate(() => document.fonts.ready);
  const buf = await page.pdf({ preferCSSPageSize: true, printBackground: true });
  await ctx.close();
  if (errs.length) throw new Error(url + ': ' + errs.join(' | '));
  return PDFDocument.load(buf);
}
/** ラジオを選ぶ（折りたたみの中にあって見えなくても）。画面の change を起こす */
const radio = (p, name, value) => p.evaluate(([n, v]) => { const e = document.querySelector(`input[name="${n}"][value="${v}"]`); e.checked = true; e.dispatchEvent(new Event('change', { bubbles: true })); }, [name, value]);
/** 欄に値を入れる（見えなくても）。input と change を起こす */
const setVal = (p, sel, value) => p.evaluate(([s, v]) => { const e = document.querySelector(s); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); }, [sel, value]);

/** 予定表の曜日の欄に、祝日の印を足す */
const markHolidays = (p) => p.evaluate((m) => {
  for (const tr of document.querySelectorAll('#sheets .cal tbody tr')) {
    const k = m[tr.cells[0].textContent];
    if (!k) continue;
    tr.cells[1].style.whiteSpace = 'nowrap';
    tr.cells[1].insertAdjacentHTML('beforeend', `<span style="font-size:min(1em,11pt);margin-left:1pt">${k}</span>`);
  }
}, marks);

// 脳トレ: 種類ごとに 2 枚、答えつき。答えのページ（3 枚目以降）は末尾へ。塗り絵カレンダーは MONTH から 2 か月
const NOTORE = [
  ['calc', null], ['kanji', null], ['machigai', null], ['cross', null], ['nurie', MONTH],
];
const parts = { qr: null, notore: [], answers: [], bingo: null, season: [], reizoko: [] };
parts.qr = await pdfOf('/otasuke/reizoko/', async (p) => { await radio(p, 'kind', 'qr'); await p.waitForSelector('.qr-code svg'); });
for (const [kind, month] of NOTORE) {
  const doc = await pdfOf('/otasuke/notore/', async (p) => {
    await radio(p, 'kind', kind);
    if (month) { await setVal(p, '#month', month); }
    await setVal(p, '#pages', '2');
    if (await p.isVisible('#answers')) await p.check('#answers');
  });
  parts.notore.push([doc, [0, 1]]);
  const rest = doc.getPageIndices().slice(2);
  if (rest.length) parts.answers.push([doc, rest]);
}
// ビンゴカード: 40 枚（1 枚の紙に 4 枚 → 10 ページ）
parts.bingo = await pdfOf('/bingo/cards.html', async (p) => { await setVal(p, '#c-count', '40'); await setVal(p, '#c-per', '4'); });
// 季節の紙: その月の季語を大きい字で 5 枚（季節と形は month.mjs）。季節の期間は開いた日から決まるので、時計をその月の中ごろに合わせる
for (const [season, form] of kigoSheets(MONTH)) {
  parts.season.push(await pdfOf('/otasuke/kigo/', async (p) => { await radio(p, 'season', season); await radio(p, 'form', form); await radio(p, 'size', 'large'); }, clockOf(MONTH)));
}
// 冷蔵庫の紙: 救急情報（シートと「冷蔵庫にあります」の貼り紙で 2 枚。空欄のまま）・服薬 1 週間・服薬 1 か月・血圧 2 週間（その月の 1 日から）
// 使う紙は 30 枚（脳トレ 10・ビンゴ 10・季節 5・冷蔵庫 5）。その前に QR の紙、後ろに答え
for (const [kind, days] of [['kyukyu'], ['fukuyaku', '7'], ['fukuyaku', 'month'], ['ketsuatsu']]) {
  parts.reizoko.push(await pdfOf('/otasuke/reizoko/', async (p) => {
    await radio(p, 'kind', kind);
    if (days) await radio(p, 'days', days);
    if (kind !== 'kyukyu') { await setVal(p, '#start', firstDay(MONTH)); await markHolidays(p); }
  }));
}

// つなぐ: QR → 脳トレの問題 → ビンゴ → 季節 → 冷蔵庫 → 脳トレの答え
const book = await PDFDocument.create();
const counts = {};
async function add(label, doc, idx) {
  const pages = await book.copyPages(doc, idx || doc.getPageIndices());
  pages.forEach((pg) => book.addPage(pg));
  counts[label] = (counts[label] || 0) + pages.length;
}
await add('QR の紙', parts.qr);
for (const [d, i] of parts.notore) await add('脳トレ', d, i);
await add('ビンゴカード', parts.bingo);
for (const d of parts.season) await add('季節の紙', d);
for (const d of parts.reizoko) await add('冷蔵庫の紙', d);
for (const [d, i] of parts.answers) await add('脳トレの答え', d, i);
book.setTitle(`脳トレ・レクの 1 か月セット ${MONTH}（yorozu-craft.com）`);
book.setCreator('yorozu-craft.com');
book.setProducer('yorozu-craft.com');
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, await book.save());
await browser.close();
server.close();
if (refused.length) console.log('配らなかった要求', refused.length, '件:', [...new Set(refused)].slice(0, 10).join(' '));
console.log(JSON.stringify(counts), '計', book.getPageCount(), 'ページ', '→', path.relative(ROOT, out), Math.round(fs.statSync(out).size / 1024) + ' KB');
