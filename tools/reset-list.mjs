// プライバシーポリシー 3 章の「このサイトのすべてのツールの保存データを削除」の一覧の決まり（K123。yorozu-plans QUEUE Q-2148、D1811 の (2)）の 1 か所。
// check-site.mjs（本番を読む）と tests/reset-list.test.mjs（手元の index.html・privacy-policy.html を読む。main に入れる前に止める）が同じ関数を呼ぶ。
//   hrefs(html)                      … ページの <a href> の並び（&amp; は & に）
//   toolsOnTopOf(html, rootDirs)     … トップの ./<名前>/ と、すべての道具（/all/）の ../<名前>/ のリンクのうち、サイト本体の中のページ（rootDirs。build-top.mjs の ROOT_DIRS）でない物 = 載っているツール
//   attr(tag, name)                  … タグの属性の値を空白・カンマで分けた並び
//   resetListCheck(pages, buttons, toolsOnTop)
//     pages   … [{ c: '/privacy-policy.html', body }, { c: '/en/privacy-policy.html', body }]（読めたページだけ）
//     buttons … 各ツールの画面の消すボタン [{ p, prefixes, legacy }]（手元で読まない時は []）
//     返す物  … { failures: [[どこ, 何]], all: 日本語版の一覧 { c, prefixes, legacy } か undefined }
export const hrefs = html => [...html.matchAll(/<a\b[^>]*\shref="([^"]+)"/g)].map(m => m[1].replace(/&amp;/g, '&'));
export const toolsOnTopOf = (html, rootDirs) => new Set(hrefs(html).map(h => h.match(/^\.\.?\/([^/]+)\/$/)).filter(Boolean).map(m => m[1]).filter(t => !rootDirs.has(t)));
export const attr = (tag, name) => ((tag.match(new RegExp(`\\s${name}="([^"]*)"`)) || [])[1] || '').split(/[\s,]+/).filter(Boolean);
export const RESET_TAG = /<button\b[^>]*\sdata-reset-storage="[^"]*"[^>]*>/;

export function resetListCheck(pages, buttons, toolsOnTop) {
  const failures = [];
  const lists = [];
  for (const { c, body } of pages) {
    const tag = (body.match(RESET_TAG) || [])[0];
    if (!tag) { failures.push([c, '3 章に「このサイトのすべてのツールの保存データを削除」ボタン（data-reset-storage）が無い']); continue; }
    if (!/reset-storage\.js["'?#]/.test(body)) failures.push([c, 'reset-storage.js を読み込んでいない']);
    lists.push({ c, prefixes: attr(tag, 'data-reset-storage'), legacy: attr(tag, 'data-reset-legacy') });
  }
  if (lists.length === 2 && (lists[0].prefixes.join(' ') !== lists[1].prefixes.join(' ') || lists[0].legacy.join(' ') !== lists[1].legacy.join(' '))) {
    failures.push(['/en/privacy-policy.html', '「すべてのツールの保存データを削除」の接頭辞・旧キーが日本語版と違う']);
  }
  const all = lists[0];
  if (all) {
    const covered = k => all.prefixes.some(x => k.startsWith(x)) || all.legacy.includes(k);
    for (const b of buttons) {
      for (const k of [...b.prefixes, ...b.legacy]) if (!covered(k)) failures.push([all.c, `${b.p} の消すボタンのキー ${k} が「すべてのツールの保存データを削除」の一覧に無い`]);
    }
    for (const t of toolsOnTop) if (!all.prefixes.includes(`${t}_`)) failures.push([all.c, `「すべてのツールの保存データを削除」の一覧にツール ${t} の接頭辞 ${t}_ が無い`]);
  }
  return { failures, all };
}
