// プライバシーポリシーの「このサイトのすべてのツールの保存データを削除」の一覧に、トップと「すべての道具」に載るツールの接頭辞が全部在るか（yorozu-plans QUEUE Q-2148、D1811 の (2)）:
// check-site.mjs が本番で見る決まり（tools/reset-list.mjs の resetListCheck）を、手元の index.html・all/index.html・日英の privacy-policy.html で回し、main に入れる前に止める。
// 12-19 朝、しくみを通すをトップに載せて配った後に check-site が 4 件で止めた（日英の一覧に shikumi_ が無かった）。各ツールの画面の消すボタンは道具の repo に在るので、ここでは見ない（[]）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resetListCheck, toolsOnTopOf } from '../tools/reset-list.mjs';
import { loadTop } from '../tools/build-top.mjs';

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const PAGES = () => [{ c: '/privacy-policy.html', body: read('privacy-policy.html') }, { c: '/en/privacy-policy.html', body: read('en/privacy-policy.html') }];
const TOP = () => toolsOnTopOf(read('index.html') + read('all/index.html'), new Set(loadTop().ROOT_DIRS));

test('手元の main: トップと「すべての道具」に載るツールの接頭辞が日英の一覧に全部在り、日英の一覧が同じ', () => {
  const top = TOP();
  assert.ok(top.size > 10, `トップのツールが読めていない（${top.size}）`);
  assert.ok(top.has('bingo'), 'トップに bingo が在る');
  const { failures, all } = resetListCheck(PAGES(), [], top);
  assert.deepEqual(failures, []);
  assert.ok(all.prefixes.length >= top.size);
});

test('一覧から bingo_ を抜いた見本（日英とも）では、check-site と同じ字で落ちる', () => {
  const cut = PAGES().map(({ c, body }) => ({ c, body: body.replace(/(data-reset-storage="[^"]*?)\bbingo_ /, '$1') }));
  assert.notEqual(cut[0].body, PAGES()[0].body, '見本が作れていない');
  const { failures } = resetListCheck(cut, [], TOP());
  assert.deepEqual(failures, [['/privacy-policy.html', '「すべてのツールの保存データを削除」の一覧にツール bingo の接頭辞 bingo_ が無い']]);
});

test('日本語版だけから抜くと、日英が違うとも言う', () => {
  const p = PAGES();
  p[0] = { ...p[0], body: p[0].body.replace(/(data-reset-storage="[^"]*?)\bbingo_ /, '$1') };
  const { failures } = resetListCheck(p, [], TOP());
  assert.deepEqual(failures.map(([w]) => w).sort(), ['/en/privacy-policy.html', '/privacy-policy.html']);
});

test('別のサイトへ移した道具と畳んだ道具の接頭辞も、一覧に残す（前に使った人の端末に残っている）', () => {
  for (const { c, body } of PAGES()) for (const x of ['filetime_', 'pac-tester_', 'henkan_', 'md-viewer_', 'ai-log_', 'fitbit-export_', 'otasuke_']) assert.match(body, new RegExp(`data-reset-storage="[^"]*\\b${x}`), `${c} ${x}`);
});
