// 総合と星空の空: 星座の名は、自分の線にいちばん近い（隣の星座の名に見えない）。東京の空を、時刻と向きを変えて 400 とおり以上で確かめる
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const src = readFileSync(new URL('../live.js', import.meta.url), 'utf8').match(/\/\/ geo:begin([\s\S]*?)\/\/ geo:end/)[1];
const { conNames } = vm.runInNewContext(`${src}\n({ conNames })`, { Math });
const data = JSON.parse(readFileSync(new URL('../sky-stars.json', import.meta.url), 'utf8'));
const D = Math.PI / 180, LAT = 35.68 * D;

function view(lst, az0, W, H) {
  const f = H / 1.06, a0 = 2 * Math.atan(H / 2 / (2 * f)), S = [];
  for (let i = 0; i < data.s.length; i += 4) {
    const h = lst - data.s[i] / 1000 * 15 * D, dec = data.s[i + 1] / 100 * D;
    const alt = Math.asin(Math.sin(LAT) * Math.sin(dec) + Math.cos(LAT) * Math.cos(dec) * Math.cos(h));
    const az = Math.atan2(-Math.cos(dec) * Math.sin(h), Math.sin(dec) * Math.cos(LAT) - Math.cos(dec) * Math.cos(h) * Math.sin(LAT)), d = az - az0;
    const cc = Math.sin(a0) * Math.sin(alt) + Math.cos(a0) * Math.cos(alt) * Math.cos(d), k = 2 * f / (1 + cc);
    const p = alt > 0 && cc > -0.2 ? [W / 2 + k * Math.cos(alt) * Math.sin(d), H / 2 - k * (Math.sin(alt) * Math.cos(a0) - Math.cos(alt) * Math.cos(d) * Math.sin(a0))] : null;
    S.push({ m: data.s[i + 2] / 100, p: p && p[0] > -40 && p[0] < W + 40 && p[1] > -40 ? p : null });
  }
  const own = data.cons.map((c) => { const l = []; for (let k = 0; k < c[3].length; k += 2) { const a = S[c[1] + c[3][k]].p, b = S[c[1] + c[3][k + 1]].p; if (a && b) l.push([a, b]); } return l; });
  return { S, own };
}
// 線の上を細かく取って、四角までの間を測る（live.js の計算とは別の測り方）
const far = (list, r) => { let m = Infinity; for (const [a, b] of list) for (let t = 0; t <= 1; t += 0.02) { const x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t; m = Math.min(m, Math.hypot(Math.max(r[0] - x, 0, x - r[0] - r[2]), Math.max(r[1] - y, 0, y - r[1] - r[3]))); } return m; };

test('星座の名は、自分の線から 20px 以内で、ほかの星座の線より近い', () => {
  let views = 0, seen = 0;
  for (const [W, H] of [[853, 340], [1280, 520], [390, 250]]) for (let h = 0; h < 24; h += 1.5) for (let az = 0; az < 360; az += 40) {
    const { S, own } = view(h * 15 * D, az * D, W, H - 34); views++;
    for (const o of conNames(data.cons, S, own, { w: W, h: H - 34 }, [], (t) => t.length * 15, {})) {
      const mine = far(own[o.c], o.r), other = Math.min(...own.map((l, i) => (i === o.c ? Infinity : far(l, o.r))));
      seen++;
      assert.ok(mine <= 21 && other > mine + 8, `${o.t}（${W}px・恒星時 ${h}・方位 ${az}）: 自分の線まで ${mine.toFixed(0)}、ほかの線まで ${other.toFixed(0)}`);
    }
  }
  assert.ok(views > 400 && seen > views, `見た空 ${views}・名 ${seen}`);
});

test('ほかの星座の線が近くて置き場が無い時は、名を出さない', () => {
  const S = [{ m: 2, p: [100, 100] }, { m: 2, p: [160, 100] }], cons = [['あ座', 0, 2, [0, 1], 'a'], ['い座', 0, 0, [], 'b']], mine = [[[100, 100], [160, 100]]];
  const names = (box) => [...conNames(cons, S, [mine, box], { w: 400, h: 300 }, [], () => 30, {})].map((o) => o.t).join();
  assert.equal(names([]), 'あ座');
  assert.equal(names([[[60, 88], [200, 88]], [[60, 112], [200, 112]], [[60, 88], [60, 112]], [[200, 88], [200, 112]]]), '');
});
