/* トップの「その場で動く道具」（HTML は tools/top/live.mjs、見た目は live.css）。data-live の在る物だけ動かす。
   計算と音は、それぞれの道具のファイル（同じサイト）をそのまま読む: 星 hoshizora-sanpo/astro.js・鍵盤 web-metronome/piano/・輪 web-roulette/wheel.js・反応 tameshite/calc.js・旗 quiz-hiroba/flags/
   画面に近づくまで星と輪と旗は読まない。音と反応は押すまで読まない。入力・結果は保存も送信もしない */
(function () {
  'use strict';
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var loaded = {};
  function load(src) {
    return loaded[src] || (loaded[src] = new Promise(function (ok, ng) {
      var s = document.createElement('script');
      s.src = src; s.onload = ok; s.onerror = function () { delete loaded[src]; s.remove(); ng(new Error(src)); };
      document.head.appendChild(s);
    }));
  }
  function near(el, fn) {
    if (!('IntersectionObserver' in window)) { fn(); return; }
    var io = new IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; })) { io.disconnect(); fn(); } }, { rootMargin: '300px' });
    io.observe(el);
  }
  var two = function (n) { return (n < 10 ? '0' : '') + n; };
  var setup = {};

  // 四角（r = [左, 上, 幅, 高さ]）と点・線分。tests/sky-names.test.mjs が、この印の間を読んで確かめる
  // geo:begin
  function inside(p, r) { return p[0] > r[0] && p[0] < r[0] + r[2] && p[1] > r[1] && p[1] < r[1] + r[3]; }
  function cross(a, b, r) {   // 線分が四角に触れるか
    var t0 = 0, t1 = 1, dx = b[0] - a[0], dy = b[1] - a[1];
    return [[-dx, a[0] - r[0]], [dx, r[0] + r[2] - a[0]], [-dy, a[1] - r[1]], [dy, r[1] + r[3] - a[1]]].every(function (q) {
      if (!q[0]) return q[1] >= 0;
      var t = q[1] / q[0]; if (q[0] < 0) t0 = Math.max(t0, t); else t1 = Math.min(t1, t);
      return t0 <= t1;
    });
  }
  function gap(a, b, r) {   // 線分から四角までのいちばん短い間
    var out = Math.max(Math.min(a[0], b[0]) - r[0] - r[2], r[0] - Math.max(a[0], b[0]), Math.min(a[1], b[1]) - r[1] - r[3], r[1] - Math.max(a[1], b[1]));
    if (out > 60) return out;   // 遠い時は、だいたいで足りる
    if (cross(a, b, r)) return 0;
    var d = 1e9, dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy || 1;
    [a, b].forEach(function (p) { d = Math.min(d, Math.hypot(Math.max(r[0] - p[0], 0, p[0] - r[0] - r[2]), Math.max(r[1] - p[1], 0, p[1] - r[1] - r[3]))); });
    [[r[0], r[1]], [r[0] + r[2], r[1]], [r[0], r[1] + r[3]], [r[0] + r[2], r[1] + r[3]]].forEach(function (p) {
      var t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l)); d = Math.min(d, Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy));
    });
    return d;
  }
  /** 星座の名の置き場。自分の線のすぐ脇（20px まで）で、ほかの星座の線からはその倍より離れた所だけ。無ければ出さない。own[i] = 星座 i の線 */
  function conNames(cons, S, own, view, used, width, kept) {
    var out = [], h = 18, taken = used.slice();
    cons.forEach(function (c, ci) {
      var mine = own[ci], pts = [], x = 0, y = 0, best = null, low = 1e9;
      for (var k = c[1]; k < c[1] + c[2]; k++) if (S[k].p) { pts.push([S[k].p[0], S[k].p[1], k]); x += S[k].p[0]; y += S[k].p[1]; }
      if (!mine.length || pts.length < Math.max(2, c[2] * 0.6)) return;
      x /= pts.length; y /= pts.length;
      mine.forEach(function (q) { pts.push([(q[0][0] + q[1][0]) / 2, (q[0][1] + q[1][1]) / 2, 1000 + q[2]]); });
      var w = width(c[0]), was = kept['c' + ci];
      if (view.quick && was === undefined) return;
      var all = mine.reduce(function (o, q) { return o.concat(q); }, []);
      // 見るのは、この星座のまわりの線と星だけ（名の幅 ＋ 線から離す間の分）
      var xs = all.map(function (p) { return p[0]; }), ys = all.map(function (p) { return p[1]; }), m = w + 70;
      var L = Math.min.apply(0, xs) - m, Q = Math.max.apply(0, xs) + m, T = Math.min.apply(0, ys) - m, B = Math.max.apply(0, ys) + m, others = [];
      own.forEach(function (list, i) { if (i !== ci) list.forEach(function (q) { if (Math.max(q[0][0], q[1][0]) > L && Math.min(q[0][0], q[1][0]) < Q && Math.max(q[0][1], q[1][1]) > T && Math.min(q[0][1], q[1][1]) < B) others.push(q); }); });
      var stars = S.filter(function (s) { return s.p && s.p[0] > L && s.p[0] < Q && s.p[1] > T && s.p[1] < B; });
      pts.concat([[x, y, -1]]).forEach(function (p) {
        [[0, 9], [0, -9 - h], [8 + w / 2, -h / 2], [-8 - w / 2, -h / 2], [6 + w / 2, 6], [-6 - w / 2, 6], [6 + w / 2, -6 - h], [-6 - w / 2, -6 - h]].forEach(function (o, oi) {
          var id = p[2] * 8 + oi; if (view.quick && id !== was) return;
          var r = [p[0] + o[0] - w / 2, p[1] + o[1], w, h], pad = [r[0] - 3, r[1] - 1, w + 6, h + 2], near = 1e9, bad;
          if (r[0] < 4 || r[0] + w > view.w - 4 || r[1] < 4 || r[1] + h > view.h) return;
          if (taken.some(function (u) { return r[0] < u[0] + u[2] + 6 && u[0] < r[0] + w + 6 && r[1] < u[1] + u[3] + 2 && u[1] < r[1] + h + 2; })) return;
          mine.forEach(function (q) { near = Math.min(near, gap(q[0], q[1], r)); });
          if (near > 20) return;
          var need = Math.max(near * 2, near + 14);
          bad = near * 0.15 + Math.hypot(r[0] + w / 2 - x, r[1] + h / 2 - y) * 0.03;
          if (bad - 2 >= low || others.some(function (q) { return gap(q[0], q[1], r) < need; })) return;
          stars.forEach(function (s) { if (inside(s.p, pad)) bad += s.m < 3 ? 6 : s.m < 4 ? 3 : 1; });
          mine.forEach(function (q) { if (cross(q[0], q[1], pad)) bad += 4; });
          if (was === id) bad -= 2;
          if (bad < low) { low = bad; best = { t: c[0], r: r, c: ci, id: id }; }
        });
      });
      if (!best || low > 7) { kept['c' + ci] = undefined; return; }
      kept['c' + ci] = best.id; taken.push(best.r); out.push(best);
    });
    return out;
  }
  // geo:end

  // ---- 今夜の空。今夜 18 時〜翌 5 時。横へ引くと向き、つまみで時刻。場所は東京で、頁の側から place で替えられる（星空の頁） ----
  setup.sky = function (box) {
    near(box, function () {
      var base = box.dataset.base;
      Promise.all([load(base + 'hoshizora-sanpo/astro.js'), fetch(base + 'sky-stars.json').then(function (r) { return r.json(); })]).then(function (r) { sky(box, r[1]); }).catch(function () { /* 読めなければ、名前とリンクだけが残る */ });
    });
  };
  function sky(box, data) {
    /* global DEG, TAU, altAz, lstRad, precessor, sun, moon, planet, PLANET_IDS */
    var cv = box.querySelector('canvas'), g = cv.getContext('2d'), range = box.querySelector('input'), when = box.querySelector('.lv-when');
    var LAT, LON, sinLat, cosLat, town;
    function place(p) { town = p.name; LAT = p.lat; LON = p.lon; sinLat = Math.sin(LAT * DEG); cosLat = Math.cos(LAT * DEG); }
    place({ name: '東京 ', lat: 35.681, lon: 139.767 });
    var HOUR = 3600000, jst = new Date(Date.now() + 9 * HOUR), h = jst.getUTCHours();
    var day0 = Date.UTC(jst.getUTCFullYear(), jst.getUTCMonth(), jst.getUTCDate()) - 9 * HOUR - (h < 5 ? 24 * HOUR : 0);
    var H0 = +(box.dataset.from || 18), from = day0 + H0 * HOUR, now = Date.now();
    var ms = now > day0 + 18.5 * HOUR && now < day0 + 29 * HOUR ? now : day0 + 20 * HOUR;   // 夜の間は今、昼は今夜 20 時
    var prec = precessor(ms), S = [], i;
    for (i = 0; i < data.s.length; i += 4) {
      var p = prec(data.s[i] / 1000 * 15 * DEG, data.s[i + 1] / 100 * DEG);
      S.push({ ra: p[0], sd: Math.sin(p[1]), cd: Math.cos(p[1]), m: data.s[i + 2] / 100, c: tint(data.s[i + 3] / 100) });
    }
    function tint(bv) { return bv < -0.05 ? '#a8c0ff' : bv < 0.2 ? '#d8e2ff' : bv < 0.5 ? '#f6f4ff' : bv < 0.9 ? '#fff2da' : bv < 1.4 ? '#ffd9a4' : '#ff9d68'; }
    // 開いた時の向き: 東〜西のうち、明るい星がいちばん多い方
    function aim() {
      var lst = lstRad(ms, LON), best = 180, top = -1;
      var up = S.filter(function (s) { return s.m < 2.6; }).map(function (s) { var q = altAz(s.sd, s.cd, s.ra, lst, sinLat, cosLat); return { a: q[0], z: q[1], w: 3 - s.m }; }).filter(function (s) { return s.a > 8 * DEG && s.a < 58 * DEG; });
      for (var d = 90; d <= 270; d += 5) {
        var v = up.reduce(function (t, s) { return t + s.w * Math.max(0, Math.cos(1.6 * Math.atan2(Math.sin(s.z - d * DEG), Math.cos(s.z - d * DEG)))); }, 0);
        if (v > top) { top = v; best = d; }
      }
      return best * DEG;
    }
    var PNAME = { mercury: '水星', venus: '金星', mars: '火星', jupiter: '木星', saturn: '土星' };
    var DIR = ['北', '北東', '東', '南東', '南', '南西', '西', '北西'];
    var kept = {}, W = 0, H = 0, az0 = aim(), font = getComputedStyle(document.body).fontFamily;
    // 動かしている間は、出ている星座の名をそのまま連れていき、0.3 秒ごとと止まった時に置き場を選び直す
    var full = 0, rest = 0;
    function draw(moving) {
      var quick = moving && Date.now() - full < 300; if (!quick) full = Date.now();
      var dpr = Math.min(2, window.devicePixelRatio || 1);
      if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      var foot = 34, f = (H - foot) / 1.06, a0 = 2 * Math.atan((H / 2 - foot) / (2 * f)), sa = Math.sin(a0), ca = Math.cos(a0);   // 地平線を下から foot の高さに
      var lst = lstRad(ms, LON);
      function put(alt, az) {
        var d = az - az0, cA = Math.cos(alt), sA = Math.sin(alt), cd = Math.cos(d), cc = sa * sA + ca * cA * cd;
        if (cc < -0.2) return null;
        var k = 2 * f / (1 + cc);
        return [W / 2 + k * cA * Math.sin(d), H / 2 - k * (sA * ca - cA * cd * sa)];
      }
      function eq(o) { return altAz(o.sd, o.cd, o.ra, lst, sinLat, cosLat); }
      var su = sun(ms), sAlt = altAz(Math.sin(su.dec), Math.cos(su.dec), su.ra, lst, sinLat, cosLat)[0] / DEG;
      var dusk = Math.max(0, Math.min(1, (sAlt + 14) / 16));   // 0 夜 → 1 日の入り
      g.fillStyle = 'rgb(' + [9, 14, 30].map(function (v, k) { return Math.round(v + ([58, 84, 132][k] - v) * dusk); }) + ')';
      g.fillRect(0, 0, W, H);
      var bright = 1 - dusk * 0.75, big = 1 + H / 1600;
      // 題の字の下には、星も線も描かない
      var shun = box.querySelector('[data-shun]') || box.parentNode.querySelector('[data-shun]'), hole = shun ? [shun.offsetLeft - 10, shun.offsetTop - 10, shun.offsetWidth + 20, shun.offsetHeight + 20] : null, segs = [];
      S.forEach(function (s) { var q = eq(s); s.p = q[0] > 0 ? put(q[0], q[1]) : null; if (s.p && (s.p[0] < -40 || s.p[0] > W + 40 || s.p[1] < -40 || (hole && inside(s.p, hole)))) s.p = null; });
      g.strokeStyle = 'rgba(150,190,232,' + 0.6 * bright + ')'; g.lineWidth = 1; g.beginPath();
      var own = data.cons.map(function (c) {
        var mine = [];
        for (var k = 0; k < c[3].length; k += 2) { var a = S[c[1] + c[3][k]].p, b = S[c[1] + c[3][k + 1]].p; if (a && b && !(hole && cross(a, b, hole))) { g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); segs.push([a, b]); mine.push([a, b, k]); } }
        return mine;
      });
      g.stroke();
      S.forEach(function (s) {
        if (!s.p) return;
        g.globalAlpha = bright * Math.max(0.45, Math.min(1, (5.4 - s.m) / 2.8)); g.fillStyle = s.c;
        g.beginPath(); g.arc(s.p[0], s.p[1], Math.max(0.7, (3.9 - s.m * 0.68) * big), 0, TAU); g.fill();
      });
      g.globalAlpha = 1;
      // 名前は、まわりの候補（at = [[中心の x, 上の y], …]）から、星と線にいちばん重ならない所へ。先に置いた名前と重なる所には置かない
      // 動かしている間に跳ねないよう、前に選んだ所は、少し悪いだけなら変えない。limit を越えて重なる名前は出さない
      var used = hole ? [hole] : [];
      function name(t, size, color, at, limit) {
        g.font = (size > 14 ? '700 ' : '') + size + 'px ' + font;
        var w = g.measureText(t).width, h2 = size * 1.2, best = -1, low = 1e9, R = [];
        at.forEach(function (c, i) {
          var r = [c[0] - w / 2, c[1], w, h2], pad = [r[0] - 3, r[1] - 1, w + 6, h2 + 2];
          if (r[0] < 4 || r[0] + w > W - 4 || r[1] < 4 || r[1] + h2 > H - foot) return;
          if (used.some(function (u) { return r[0] < u[0] + u[2] + 6 && u[0] < r[0] + w + 6 && r[1] < u[1] + u[3] + 2 && u[1] < r[1] + h2 + 2; })) return;
          var bad = i * 0.3;
          S.forEach(function (s) { if (s.p && inside(s.p, pad)) bad += s.m < 3 ? 6 : s.m < 4 ? 3 : 1; });
          segs.forEach(function (q) { if (cross(q[0], q[1], pad)) bad += 4; });
          if (kept[t] === i) bad -= 2;
          R[i] = r; if (bad < low) { low = bad; best = i; }
        });
        if (best < 0 || low > limit) return;
        kept[t] = best; used.push(R[best]); g.fillStyle = color; g.textAlign = 'left'; g.fillText(t, R[best][0], R[best][1] + size);
      }
      function round(p, r, t, size) {   // 点のまわりの候補: 右・左・下・上
        g.font = (size > 14 ? '700 ' : '') + size + 'px ' + font;
        var w = g.measureText(t).width / 2 + r + 5;
        return [[p[0] + w, p[1] - size * 0.6], [p[0] - w, p[1] - size * 0.6], [p[0], p[1] + r + 3], [p[0], p[1] - r - 3 - size * 1.2]];
      }
      // 月と惑星
      var M = moon(ms), mq = altAz(Math.sin(M.dec), Math.cos(M.dec), M.ra, lst, sinLat, cosLat), mp = mq[0] > 0 ? put(mq[0], mq[1]) : null;
      if (mp && mp[0] > -20 && mp[0] < W + 20) {
        var R = 13, k = M.illum, ex = Math.abs(1 - 2 * k) * R, tilt = moonTilt(M, su, lst, put, mp);
        g.save(); g.translate(mp[0], mp[1]); g.rotate(tilt);
        g.fillStyle = '#39425c'; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill();
        g.fillStyle = '#f7f3e2'; g.beginPath(); g.arc(0, 0, R, -Math.PI / 2, Math.PI / 2); g.ellipse(0, 0, ex, R, 0, Math.PI / 2, k < 0.5 ? -Math.PI / 2 : Math.PI * 1.5, k < 0.5); g.fill();
        g.restore();
        name('月', 16, '#ffffff', round(mp, R + 1, '月', 16), 99);
        used.push([mp[0] - R, mp[1] - R, R * 2, R * 2]);
      }
      PLANET_IDS.forEach(function (id) {
        var q = planet(id, ms, prec), a = altAz(Math.sin(q.dec), Math.cos(q.dec), q.ra, lst, sinLat, cosLat), p = a[0] > 0 ? put(a[0], a[1]) : null;
        if (!p || p[0] < -20 || p[0] > W + 20) return;
        g.fillStyle = '#ffe2a8'; g.beginPath(); g.arc(p[0], p[1], Math.max(2.4, 4.2 - q.mag * 0.6) * big, 0, TAU); g.fill();
        name(PNAME[id], 16, '#ffe9bf', round(p, 6, PNAME[id], 16), 99);
      });
      g.font = '700 15px ' + font; g.textAlign = 'left';
      conNames(data.cons, S, own, { w: W, h: H - foot, quick: quick }, used, function (t) { return g.measureText(t).width; }, kept).forEach(function (o) {
        used.push(o.r); g.fillStyle = 'rgba(255,255,255,' + (0.55 + 0.4 * bright) + ')'; g.fillText(o.t, o.r[0], o.r[1] + 15);
      });
      Object.keys(data.n).forEach(function (k) { var p = S[k].p; if (p) name(data.n[k], 13, 'rgba(214,226,246,0.9)', round(p, 6, data.n[k], 13), 4); });
      // 地平線（この狭さでは直線で足りないので、円のまま）と方角
      g.fillStyle = '#05080f'; g.beginPath(); g.moveTo(-10, H + 10);
      for (i = -40; i <= 40; i++) { var e = put(0, az0 + i * 3 * DEG); if (e) g.lineTo(Math.max(-10, Math.min(W + 10, e[0])), e[1]); }
      g.lineTo(W + 10, H + 10); g.fill();
      g.font = '700 16px ' + font; g.fillStyle = '#ffffff'; g.textAlign = 'center';
      for (i = 0; i < 8; i++) { var q2 = put(0, i * 45 * DEG); if (q2 && q2[0] > 20 && q2[0] < W - 20) g.fillText(DIR[i], q2[0], Math.min(H - 8, q2[1] + 24)); }
      var t = new Date(ms + 9 * HOUR), hm = t.getUTCHours() + ':' + two(t.getUTCMinutes());
      when.textContent = town + (t.getUTCMonth() + 1) + '月' + t.getUTCDate() + '日 ' + hm;
      range.setAttribute('aria-valuetext', hm);
      var deg = Math.round(((az0 / DEG) % 360 + 360) % 360);
      cv.setAttribute('aria-valuenow', deg); cv.setAttribute('aria-valuetext', DIR[Math.round(deg / 45) % 8]);
      box.dispatchEvent(new CustomEvent('sky', { detail: { ms: ms, from: from, h0: H0, prec: prec, data: data, stars: S, lat: LAT, lon: LON } }));
    }
    function moonTilt(M, su, lst, put, mp) {   // 光る側 = 月から太陽への向き
      var a = Math.sin(M.dec), b = Math.cos(M.dec), v = [b * Math.cos(M.ra), b * Math.sin(M.ra), a], c = Math.cos(su.dec), w = [c * Math.cos(su.ra), c * Math.sin(su.ra), Math.sin(su.dec)];
      var q = v.map(function (x, k) { return x + 0.02 * w[k]; }), l = Math.hypot(q[0], q[1], q[2]), dec = Math.asin(q[2] / l), z = altAz(Math.sin(dec), Math.cos(dec), Math.atan2(q[1], q[0]), lst, sinLat, cosLat), p = put(z[0], z[1]);
      return p ? Math.atan2(p[1] - mp[1], p[0] - mp[0]) : 0;
    }
    box.addEventListener('place', function (e) { place(e.detail); draw(); });
    var raf = 0;
    function ask() { if (!raf) raf = requestAnimationFrame(function () { raf = 0; draw(true); }); clearTimeout(rest); rest = setTimeout(draw, 180); }
    new ResizeObserver(function () { W = cv.clientWidth; H = cv.clientHeight; ask(); }).observe(cv);
    range.value = Math.round((ms - from) / 60000);
    range.addEventListener('input', function () { ms = from + range.value * 60000; ask(); });
    var x0 = null;
    cv.addEventListener('pointerdown', function (e) { x0 = e.clientX; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener('pointermove', function (e) { if (x0 === null) return; az0 -= (e.clientX - x0) / ((H - 34) / 1.06); x0 = e.clientX; ask(); });
    ['pointerup', 'pointercancel'].forEach(function (t) { cv.addEventListener(t, function () { x0 = null; }); });
    cv.addEventListener('keydown', function (e) { var d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); az0 += d * 10 * DEG; ask(); } });
    box.classList.add('is-on');
  }

  // ---- 鍵盤。音はブラウザピアノの音源 ----
  setup.piano = function (box) {
    box.play = function (m, ms) {   // 頁の側から鳴らす（譜面の「鳴らす」）
      var k = box.querySelector('[data-m="' + m + '"]');
      return ready().then(function () { if (!synth.unlock()) return; synth.noteOn(m); if (k) k.classList.add('is-down'); setTimeout(function () { synth.noteOff(m); if (k) k.classList.remove('is-down'); }, ms); });
    };
    var base = box.dataset.base + 'web-metronome/piano/', synth = null, held = {}, keys = Array.prototype.slice.call(box.querySelectorAll('button'));
    function ready() { return load(base + 'piano-core.js').then(function () { return load(base + 'synth.js'); }).then(function () { synth = synth || new window.PianoSynth(); return synth; }); }
    function on(id, k) {
      if (held[id] === k) return;
      off(id);
      held[id] = k; k.classList.add('is-down');
      box.dispatchEvent(new CustomEvent('note', { detail: +k.dataset.m }));
      var m = +k.dataset.m, play = function () { if (synth.unlock()) synth.noteOn(m); if (held[id] !== k) setTimeout(function () { synth.noteOff(m); }, 250); };
      if (synth) play(); else ready().then(play, function () { /* 音の部品が読めない時は、鍵だけ動く */ });
    }
    function off(id) {
      var k = held[id]; if (!k) return;
      delete held[id]; k.classList.remove('is-down');
      if (synth && synth.ctx) synth.noteOff(+k.dataset.m);
    }
    var at = function (e) { var k = document.elementFromPoint(e.clientX, e.clientY); return k && k.closest ? k.closest('.lv-piano button') : null; };
    box.addEventListener('pointerdown', function (e) {
      var k = e.target.closest('button'); if (!k || e.button) return;
      if (k.hasPointerCapture(e.pointerId)) k.releasePointerCapture(e.pointerId);
      on(e.pointerId, k);
    });
    window.addEventListener('pointermove', function (e) { if (!held[e.pointerId]) return; var k = at(e); if (k) on(e.pointerId, k); });
    ['pointerup', 'pointercancel'].forEach(function (t) { window.addEventListener(t, function (e) { off(e.pointerId); }); });
    box.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    box.addEventListener('keydown', function (e) {
      var i = keys.indexOf(document.activeElement), d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (d && keys[i + d] && keys[i + d].offsetParent) { e.preventDefault(); keys[i].tabIndex = -1; keys[i + d].tabIndex = 0; keys[i + d].focus(); }
      else if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); on('key', keys[i]); }
    });
    box.addEventListener('keyup', function (e) { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); off('key'); } });
    box.addEventListener('focusout', function () { off('key'); });
  };

  // ---- ルーレット。輪はルーレット・くじ引きの物 ----
  setup.wheel = function (box) {
    var items = box.dataset.items.split('|'), btn = box.querySelector('button'), res = box.querySelector('.lv-res'), disc = box.querySelector('.lv-disc');
    var want = false, spin = null, asked = false;
    function press() { if (spin) spin(); else { want = true; btn.setAttribute('aria-disabled', 'true'); get(); } }   // 部品が届く前に押したら、届いてから回す
    btn.addEventListener('click', press); disc.addEventListener('click', press);
    near(box, get);
    function get() {
      if (asked) return; asked = true;
      load(box.dataset.base + 'web-roulette/wheel.js').then(function () {
        var w = window.RouletteWheel.create(disc), busy = false;
        w.draw(items.map(function (n) { return { name: n, weight: 1 }; }), false);
        spin = function () {
          if (busy) return;
          var hit = Math.floor(Math.random() * items.length);
          var end = function () { busy = false; btn.setAttribute('aria-disabled', 'false'); res.textContent = items[hit]; res.classList.add('is-hit'); w.mark([], hit); };
          w.mark([], -1); res.classList.remove('is-hit');
          if (calm) { w.turnTo(hit); end(); return; }
          busy = true; btn.setAttribute('aria-disabled', 'true');
          w.spin(hit, 3200, 5, function () {}, end);
        };
        if (want) spin();
      }).catch(function () { asked = false; want = false; btn.setAttribute('aria-disabled', 'false'); });
    }
  };

  // ---- 反射神経テスト（1 回だけ測る） ----
  setup.react = function (b) {
    var big = b.querySelector('.lv-big'), sub = b.querySelector('.lv-sub'), st = '', t0 = 0, timer = 0, turn = 0, C = null;
    function set(s, x, y) { st = s; b.dataset.st = s; big.textContent = x; sub.textContent = y; }
    function press(e) {
      var t = e.timeStamp > 0 && e.timeStamp <= performance.now() + 1 ? e.timeStamp : performance.now();
      if (st === 'wait') { clearTimeout(timer); set('', 'フライング', 'もう一度'); return; }
      if (st === 'go') {
        var j = C.hanshaJudge(t0, t);
        if (j.kind === 'ok') { set('done', Math.round(j.ms), 'もう一度'); big.insertAdjacentHTML('beforeend', '<small>ミリ秒</small>'); } else set('', 'フライング', 'もう一度');
        return;
      }
      set('wait', '待って', '緑になったら押す'); var mine = ++turn;   // 部品が届く前に押し直した時は、最後の 1 回だけを測る
      load(b.dataset.base + 'tameshite/calc.js').then(function () {
        C = window.Calc; if (st !== 'wait' || mine !== turn) return;
        timer = setTimeout(function () { requestAnimationFrame(function (ts) { if (st === 'wait') { set('go', '押す', '\u00a0'); t0 = ts; } }); }, C.hanshaWait(Math.random()));
      }, function () { location.href = b.dataset.base + 'tameshite/hansha/'; });
    }
    b.addEventListener('pointerdown', function (e) { if (!e.button) press(e); });
    b.addEventListener('keydown', function (e) { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); press(e); } });
  };

  // ---- 国旗クイズ。最初の 1 問は日付で決まる ----
  setup.flag = function (box) {
    var all = box.dataset.flags.split('|').map(function (x) { return x.split(':'); }), img = box.querySelector('img'), ans = box.querySelector('.lv-ans'), after = box.parentNode.querySelector('.lv-then');
    var d = new Date(), seed = d.getFullYear() * 372 + d.getMonth() * 31 + d.getDate();
    function rnd() { seed = (seed * 16807 + 11) % 2147483647; return seed / 2147483647; }
    function ask() {
      var pool = all.slice(), pick = [], hit;
      while (pick.length < 4) pick.push(pool.splice(Math.floor(rnd() * pool.length), 1)[0]);
      hit = pick[Math.floor(rnd() * 4)];
      img.src = box.dataset.base + 'quiz-hiroba/flags/4x3/' + hit[0] + '.svg'; img.alt = '国旗';
      ans.textContent = ''; ans.classList.remove('is-done');
      var done = false;
      pick.forEach(function (c) {
        var b = document.createElement('button'); b.type = 'button'; b.textContent = c[1];
        b.addEventListener('click', function () {
          if (done) return; done = true;
          img.alt = hit[1] + 'の国旗'; ans.classList.add('is-done'); if (after) after.classList.add('is-on');
          Array.prototype.forEach.call(ans.querySelectorAll('button:not(.lv-next)'), function (x) {
            x.setAttribute('aria-disabled', 'true');
            if (x.textContent === hit[1]) { x.className = 'is-ok'; x.insertAdjacentHTML('beforeend', '<i><span class="visually-hidden">正解</span></i>'); }
            else x.className = x === b ? 'is-ng' : 'is-off';
          });
          next.focus({ preventScroll: true });
        });
        ans.appendChild(b);
      });
      var next = document.createElement('button'); next.type = 'button'; next.className = 'lv-next'; next.textContent = '次の問題';
      next.addEventListener('click', function () { ask(); ans.firstChild.focus({ preventScroll: true }); });
      ans.appendChild(next);
    }
    near(box, ask);
  };

  // ---- 時計と FILETIME（同じ今を、2 つの書き方で） ----
  var ticks = [];
  setup.clock = function (box) {
    var a = box.querySelector('.lv-ymd'), b = box.querySelector('.lv-hm');
    ticks.push(function (d) {
      var x = (d.getMonth() + 1) + '月' + d.getDate() + '日（' + '日月火水木金土'[d.getDay()] + '）', y = d.getHours() + ':' + two(d.getMinutes());
      if (a.textContent !== x) a.textContent = x;
      if (b.textContent !== y) b.textContent = y;
    });
  };
  var ft = document.querySelector('[data-ft]'), nowEl = document.querySelector('[data-now]');
  if (ft) ticks.push(function (d) {
    ft.textContent = String(BigInt(Math.floor(d.getTime() / 1000)) * 10000000n + 116444736000000000n);
    nowEl.textContent = d.getFullYear() + '-' + two(d.getMonth() + 1) + '-' + two(d.getDate()) + ' ' + two(d.getHours()) + ':' + two(d.getMinutes()) + ':' + two(d.getSeconds());
  });
  Array.prototype.forEach.call(document.querySelectorAll('[data-live]'), function (el) { if (setup[el.dataset.live]) setup[el.dataset.live](el); });
  // 日付つきの行: 過ぎていない最初の 1 件を出す。全部過ぎたら、日付の無い行（リンクだけ）になる
  Array.prototype.forEach.call(document.querySelectorAll('[data-dated]'), function (tr) {
    var now = new Date(Date.now() + 9 * 3600e3).toISOString(), hit = JSON.parse(tr.dataset.dated).filter(function (x) { return x[0] > now; })[0], td = tr.querySelectorAll('td');
    if (hit) { td[0].textContent = hit[1]; td[1].textContent = hit[2]; } else { td[0].textContent = ''; td[1].remove(); }
  });
  Array.prototype.forEach.call(document.querySelectorAll('[data-day]'), function (e) { e.textContent = new Date().getDate(); });
  if (ticks.length) (function tick() { var d = new Date(); ticks.forEach(function (f) { f(d); }); setTimeout(tick, 1000 - d.getMilliseconds() + 5); })();
})();
