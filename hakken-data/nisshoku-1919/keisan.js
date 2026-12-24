// 計算だけ。画面には触らない（node の試験から同じ物を読む）。角度はどれも秒角
const Keisan = (() => {
const GR = 1.75, NEWTON = .87;                          // 論文 292 ページ
const ENBAN = 12.3 * 50 / 15.8;                          // 目盛りの読み → 太陽の縁での角度（12.3″ で 1 目盛り、50′ の所から 15.8′ へ）
// 天体写真儀の乾板 16 枚（1〜12、15〜18）の、明るい星 5 個から出した値（論文 311 ページ）。縮尺の変化 e の分を引くと曲がり。e の係数は 0.240、星 10 が写っていない 15 番だけ 0.283
const HOSHI5 = [.056, .049, .047, .059, .050, .059, .036, .046, .035, .048, .045, .059, .026, .024, .028, .029];
const KEISU = HOSHI5.map((_, i) => i === 12 ? .283 : .24);
const E = { s: .082, b: .020 };                          // s: 縮尺が変わった、b: 像がぼけただけ（312 ページ）
const ten = y => HOSHI5.map((v, i) => (v - KEISU[i] * E[y]) * ENBAN);
const KANSOKU = [
  { na: 'ソブラル 4 インチ望遠鏡', v: 1.98, g: .12, ten: [1.94, 2.06], mai: '乾板 7 枚。', su: '点は縦と横の 2 方向（赤緯・赤経）' },
  { na: 'プリンシペ 天体写真儀', v: 1.61, g: .30, ten: [1.94, 1.44, 1.55, 1.67], mai: '乾板 2 枚。', su: '点は比較の組 4 つ' },
  { na: 'ソブラル 天体写真儀', v: null, g: null, ten: [], mai: '乾板 16 枚。', su: '点は 1 枚ごとの計算値（論文の式から）' },
];
const YOMI = { s: { na: '縮尺が変わった', v: .93, g: null }, b: { na: '像がぼけただけ', v: 1.52, g: null }, r: { na: '1979 年の測り直し', v: 1.55, g: .34 } };
const kansoku = S => KANSOKU.map((o, i) => i < 2 ? o : { ...o, v: YOMI[S.y].v, g: YOMI[S.y].g, ten: S.y === 'r' ? [] : ten(S.y), ...(S.y === 'r' ? { mai: '', su: '1979 年に測り直した値' } : {}) });
const heikin = S => { const a = kansoku(S).filter((_, i) => S.k[i]); return a.length ? a.reduce((s, o) => s + o.v, 0) / a.length : null; };
const maru = v => Math.round((v + 1e-9) * 100) / 100;     // 画面の値。1.795 は 1.80。差は丸めた値から引く
const HAJIME = () => ({ k: [true, true, true], y: 's' });
const toHash = S => { const h = `h-${S.k.map(Number).join('')}-${S.y}`; return h === 'h-111-s' ? '' : h; };
const fromHash = h => { const m = /^#?h-([01]{3})-([sbr])$/.exec(h || ''); return m ? { k: [...m[1]].map(c => c === '1'), y: m[2] } : HAJIME(); };
return { GR, NEWTON, HOSHI5, KEISU, E, ten, KANSOKU, YOMI, kansoku, heikin, maru, HAJIME, toHash, fromHash };
})();
if (typeof module !== 'undefined') module.exports = Keisan;
