// ジャンルのトップの 5 枚（情シス・PC、集まり、学校、家族・介護、ためす）の中身。頁の型は genre.mjs の shell
// 開いた時の値は、隣の repo の道具の計算そのもの。頁の側は、触られた時に同じ部品を読んで計算し直す
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { SIBLINGS } from './live.mjs';

const req = createRequire(join(SIBLINGS, 'x.js'));
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const b = '../';

/** 情シス・PC: 管理コンソール。主役は、アドレスの 32 ビットを切る帯（プレフィックス長を動かす） */
export function it({ shell, link, board, jstNow }) {
  const S = req('./infra-calc/lib/subnet.js'), U = req('./infra-calc/constants.js').AD_FLAGS.attrs.userAccountControl.bits, C = req('./filetime/calc.js');
  const V6 = req('./infra-calc/lib/ipv6.js'), K = req('./henkan/lib/kana.js');
  const ip = '192.168.10.0', p = 26, r = S.calc(S.parseIp(ip), p), bits = S.parseIp(ip).toString(2).padStart(32, '0');
  const oct = ip.split('.').map((o, i) => `<div class="it-oct"><input type="text" inputmode="numeric" maxlength="3" value="${o}" aria-label="IPv4 アドレスの ${i + 1} つ目"><span class="it-bits">${[...bits.slice(i * 8, i * 8 + 8)].map((x, k) => `<i${i * 8 + k < p ? ' class="is-net"' : ''}>${x}</i>`).join('')}</span></div>`).join('');
  const out = [['ネットワークアドレス', 'network', r.network], ['使えるホスト', 'hosts', `${r.first} 〜 ${r.last}`], ['ブロードキャストアドレス', 'broadcast', r.broadcast], ['サブネットマスク', 'mask', r.mask], ['ホストの数', 'count', r.count]];
  const on = 66050, pick = [2, 32, 512, 65536, 262144, 524288, 1048576, 4194304];
  const flag = (v) => { const f = U.find((x) => x[0] === v); return `<li><label><input type="checkbox" value="${v}"${on & v ? ' checked' : ''}><span>${esc(f[1])}</span><b>${v}</b></label></li>`; };
  const today = jstNow().slice(0, 10), left = (d) => Math.round((Date.parse(d) - Date.parse(today)) / 864e5);
  const v6 = '2001:0db8:0000:0000:0000:0000:0000:0001', wide = 'ＡＢＣ－１２３';
  const rows = [
    ['/pac-tester/', 'https://www.example.com/', 'PROXY proxy.example.net:8080'], ['/ADSearch/', 'Get-ADComputer pc001', 'pc001$（RSAT なし）'],
    ['/infra-calc/ipv6/', v6, V6.calc(v6).rows.find((x) => x.head === '省略した形').value], ['/henkan/zenkaku/', wide, K.convert(wide, { alnum: 'half', symbol: 'half' }).text],
    ['/henkan/json/', '{"id":1,"ok":true}', '整形、エラーの行番号'], ['/henkan/csv/', 'Shift_JIS の .csv', 'UTF-8 の .csv'], ['/henkan/diff/', '2 つのテキスト', '違う行と文字に色'], ['/henkan/pdf/', '.pdf', '結合・分割・回転'],
    ['/md-viewer/', '.md', 'プレビュー（Mermaid の図つき）'], ['/ai-log/', 'conversations.json', '会話ごとの .md'], ['/fitbit-export/', '書き出しの .zip', '日ごとの .csv'],
  ];
  const at = 134424444000000000n, jst = C.formatInZone(at, 'Asia/Tokyo').text.slice(0, 19), utc = C.formatUtc(at).slice(0, 19);
  return shell({ id: 'it', dir: 'it', title: '情シス・PC', css: ['it/it.css'], js: ['it/it.js'], main: `    <section class="it-net" aria-labelledby="i-net"><div class="it-top"><h1>情シス・PC</h1><h2 id="i-net">${link(b, '/infra-calc/subnet/')}</h2></div>
      <div class="it-tape">${oct}<div class="it-cut" role="slider" tabindex="0" aria-label="プレフィックス長" aria-valuemin="0" aria-valuemax="32" aria-valuenow="${p}"><b>/${p}</b></div></div>
      <dl class="it-out" aria-live="polite">${out.map(([n, k, v]) => `<div><dt>${n}</dt><dd data-k="${k}">${v}</dd></div>`).join('')}</dl></section>
    <div class="it-two">
      <section aria-labelledby="i-end"><h2 id="i-end"><a href="https://endboard.yorozu-craft.com/">エンドボード</a><small>サポート終了日</small></h2>
        <table>${board.end.filter((x) => x.end >= today).map((x) => `<tr data-end="${x.end}T24:00"><th scope="row">${esc(x.name)}<td>${x.end}<td class="it-left" data-left="${x.end}">あと ${left(x.end).toLocaleString('ja-JP')} 日`).join('')}</table></section>
      <section aria-labelledby="i-stop"><h2 id="i-stop"><a href="https://stopboard.yorozu-craft.com/">ストップボード</a><small>メンテナンス予定</small></h2>
        <table>${board.stop.filter((x) => x.end > jstNow()).map((x) => `<tr data-end="${x.end}"><th scope="row">${esc(x.name)}<td>${x.start.replace('T', ' ').slice(5)} 〜 ${x.end.replace('T', ' ').slice(x.start.slice(0, 10) === x.end.slice(0, 10) ? 11 : 5)}<td${x.kind === '一部制限' ? ' class="is-part"' : ''}>${x.kind}`).join('')}</table></section>
    </div>
    <div class="it-two">
      <section class="it-uac" aria-labelledby="i-uac"><h2 id="i-uac">${link(b, '/infra-calc/ad-flags/')}</h2>
        <p class="it-num"><b data-uac>${on}</b><span data-hex>0x${on.toString(16).toUpperCase()}</span></p>
        <ul>${pick.map(flag).join('')}</ul></section>
      <section class="it-ft" aria-labelledby="i-ft"><h2 id="i-ft">${link(b, '/filetime/')}</h2>
        <p class="it-num"><b data-ft>&nbsp;</b><span data-now>&nbsp;</span></p>
        <label class="it-in"><span>FILETIME・Unix 秒</span><input type="text" inputmode="numeric" value="${at}" autocomplete="off" spellcheck="false"></label>
        <dl aria-live="polite"><div><dt>日本時間</dt><dd data-f="jst">${jst}</dd></div><div><dt>UTC</dt><dd data-f="utc">${utc}</dd></div><div><dt>16 進</dt><dd data-f="hex">${C.toHex64(at)}</dd></div><div><dt>Unix 秒</dt><dd data-f="unix">${C.ticksToUnixSeconds(at)}</dd></div></dl></section>
    </div>
    <section class="it-list" aria-label="ほかの道具"><table><thead><tr><th scope="col">道具<th scope="col">入力<th scope="col">結果</thead><tbody>${rows.map((x) => `<tr><th scope="row">${link(b, x[0])}<td>${esc(x[1])}<td>${esc(x[2])}`).join('')}</tbody></table></section>` });
}
