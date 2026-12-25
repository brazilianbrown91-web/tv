/* لوحات مرسومة بالكود بالكامل (SVG) */
var ART = (function () {
  var W = 1920, H = 1080;
  function rnd(seed) { return function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; }
  function grad(id, stops) {
    return '<linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1">' + stops.map(function (s, i) {
      return '<stop offset="' + (i / (stops.length - 1)) + '" stop-color="' + s + '"/>';
    }).join('') + '</linearGradient>';
  }
  function rect(x, y, w, h, f, extra) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + f + '" ' + (extra || '') + '/>'; }
  function poly(p, f, extra) { return '<polygon points="' + p + '" fill="' + f + '" ' + (extra || '') + '/>'; }
  function path(d, f, extra) { return '<path d="' + d + '" fill="' + f + '" ' + (extra || '') + '/>'; }
  function circ(x, y, r, f, extra) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + f + '" ' + (extra || '') + '/>'; }
  function sky(stops, defs) { return '<defs>' + grad('s', stops) + (defs || '') + '</defs>' + rect(0, 0, W, H, 'url(#s)'); }
  function moon(x, y, r, c) {
    return path('M' + (x + .35 * r) + ' ' + (y - .937 * r) + 'A' + r + ' ' + r + ' 0 1 0 ' + (x + .35 * r) + ' ' + (y + .937 * r) + 'A' + .96 * r + ' ' + .96 * r + ' 0 0 1 ' + (x + .35 * r) + ' ' + (y - .937 * r) + 'z', c);
  }
  function stars(n, h, seed) {
    var r = rnd(seed), s = '';
    for (var i = 0; i < n; i++) s += circ(Math.round(r() * W), Math.round(r() * h), (1 + r() * 2).toFixed(1), '#fff', 'opacity="' + (.25 + r() * .6).toFixed(2) + '"');
    return s;
  }
  function ridge(base, amp, seed, steps) {
    var r = rnd(seed), st = W / steps, d = 'M0 ' + H + 'L0 ' + base, x = 0, y = base;
    for (var i = 1; i <= steps; i++) {
      var ny = base + (r() - .5) * amp * 2, nx = i * st;
      d += 'C' + (x + st / 2) + ' ' + y + ' ' + (nx - st / 2) + ' ' + ny + ' ' + nx + ' ' + ny; x = nx; y = ny;
    }
    return d + 'L' + W + ' ' + H + 'z';
  }

  function sadu() {
    var R = '#8f1d1d', B = '#17100d', C = '#ddd0b6', G = '#b57c2c', s = rect(0, 0, W, H, B), i, x;
    s += rect(0, 0, W, 165, R);
    for (i = -1; i < 12; i++) { x = i * 175; s += poly([x, 160, x + 87, 25, x + 175, 160].join(' '), C) + poly([x + 50, 160, x + 87, 95, x + 125, 160].join(' '), G); }
    s += rect(0, 165, W, 25, R) + rect(0, 190, W, 62, C);
    for (i = 0; i < 37; i++) s += rect(18 + i * 52, 208, 18, 26, i % 2 ? B : R);
    for (i = 0; i < 10; i++) {
      x = i * 212; var a = i % 2 ? C : R;
      s += poly([x - 95, 372, x, 277, x + 95, 372, x, 467].join(' '), a) + poly([x - 46, 372, x, 326, x + 46, 372, x, 418].join(' '), B) + poly([x - 17, 372, x, 355, x + 17, 372, x, 389].join(' '), G);
    }
    s += rect(0, 490, W, 62, G) + rect(0, 505, W, 5, C) + rect(0, 531, W, 5, C) + rect(0, 552, W, 190, C);
    var z = ''; for (i = 0; i < 24; i++) z += (i ? 'L' : 'M') + (i * 88 - 20) + ' ' + (i % 2 ? 690 : 612);
    s += path(z, 'none', 'stroke="' + R + '" stroke-width="30"');
    s += rect(0, 742, W, 82, R) + rect(0, 756, W, 6, C) + rect(0, 780, W, 6, C) + rect(0, 804, W, 6, C);
    for (i = 0; i < 8; i++) s += rect(100 + i * 265, 846, 44, 24, G);
    for (i = -1; i < 8; i++) { x = i * 265; s += poly([x, 890, x + 265, 890, x + 132, 1070].join(' '), i % 2 ? C : R); }
    return s;
  }

  function palm(x, y, h, c) {
    var top = y - h, s = path('M' + (x - h * .028) + ' ' + y + 'Q' + (x - h * .005) + ' ' + (y - h / 2) + ' ' + (x - h * .014) + ' ' + top + 'h' + h * .028 + 'Q' + (x + h * .02) + ' ' + (y - h / 2) + ' ' + (x + h * .032) + ' ' + y + 'z', c);
    var f = [[-.52, .2], [-.5, -.02], [-.4, -.2], [-.22, -.31], [.1, -.33], [.27, -.27], [.42, -.18], [.51, .01], [.5, .22], [-.3, .3], [.3, .3]];
    f.forEach(function (p) {
      var ex = x + p[0] * h, ey = top + p[1] * h, mx = x + p[0] * h * .55, my = top + p[1] * h * .5 - h * .2;
      s += path('M' + x + ' ' + top + 'Q' + mx + ' ' + my + ' ' + ex + ' ' + ey + 'Q' + (mx * .98 + x * .02) + ' ' + (my + h * .13) + ' ' + x + ' ' + (top + h * .03) + 'z', c);
    });
    return s + circ(x - h * .04, top + h * .06, h * .035, c) + circ(x + h * .045, top + h * .065, h * .035, c);
  }
  function palms() {
    return sky(['#d9823e', '#eeb064', '#f7d79a']) + circ(960, 730, 210, '#fbe9bf') +
      path(ridge(800, 18, 11, 4), '#7a4a26') + palm(1180, 805, 290, '#6a3b1d') + palm(640, 810, 250, '#6a3b1d') +
      palm(170, 860, 640, '#35190b') + palm(420, 870, 430, '#35190b') + palm(1450, 870, 690, '#35190b') + palm(1760, 860, 480, '#35190b') +
      path(ridge(870, 16, 5, 3), '#35190b');
  }

  function crenel(x, y, w, n, s, c) { var o = '', st = w / n; for (var i = 0; i < n; i++) o += poly([x + i * st, y + 1, x + i * st + st * .2, y - s * .6, x + (i + .5) * st, y - s, x + i * st + st * .8, y - s * .6, x + (i + 1) * st, y + 1].join(' '), c); return o; }
  function najdi() {
    var i, s = sky(['#1f2149', '#5b3157', '#b8584f', '#e79a63']) + stars(70, 330, 9) + moon(1580, 180, 46, '#f5e3b5');
    s += rect(20, 520, 560, 330, '#5f2d20') + crenel(20, 520, 560, 14, 38, '#5f2d20') + rect(1380, 580, 540, 270, '#5f2d20') + crenel(1380, 580, 540, 14, 36, '#5f2d20');
    s += path('M540 850L560 400H1370L1390 850z', '#7a3b28') + crenel(560, 400, 810, 16, 50, '#7a3b28');
    s += poly('540 850 560 400 640 400 640 850', '#000', 'opacity=".14"');
    for (i = 0; i < 9; i++) s += poly([680 + i * 66, 480, 697 + i * 66, 452, 714 + i * 66, 480].join(' '), '#3c1a11');
    [700, 1190].forEach(function (x) { s += rect(x - 8, 532, 66, 76, '#3c1a11') + rect(x, 540, 50, 60, '#f3c569'); });
    [150, 400, 1520, 1730].forEach(function (x) { s += poly([x, 680, x + 20, 645, x + 40, 680].join(' '), '#34150e') + rect(x, 700, 40, 46, '#e2a24b'); });
    s += path('M880 850V700Q960 620 1040 700V850z', '#34150e') + rect(902, 716, 116, 134, '#a8712f') + rect(957, 716, 6, 134, '#5d3a14');
    for (i = 0; i < 3; i++) s += rect(902, 740 + i * 38, 116, 5, '#5d3a14');
    return s + rect(0, 848, W, 240, '#a06a43') + path(ridge(930, 14, 3, 3), '#7d4d2f') + palm(110, 900, 380, '#25100a') + palm(1820, 910, 430, '#25100a');
  }

  function night() {
    return sky(['#0c1030', '#1b1f50', '#3b2b5e'], '<radialGradient id="g"><stop offset="0" stop-color="#f3dda0" stop-opacity=".35"/><stop offset="1" stop-color="#f3dda0" stop-opacity="0"/></radialGradient>') +
      stars(190, 760, 77) + circ(560, 310, 330, 'url(#g)') + moon(560, 310, 125, '#f2e2ae') +
      path(ridge(780, 60, 21, 3), '#3b2450') + path(ridge(870, 60, 35, 3), '#291739') + path(ridge(980, 40, 50, 2), '#170d23');
  }

  function alula() {
    return sky(['#f0b27e', '#f7cf9f', '#fbe6c5']) + circ(1500, 330, 90, '#fff3d6') +
      path('M-40 860Q0 520 190 470Q360 430 450 560Q540 640 560 860z', '#cf8a5e') + path('M1390 860Q1430 640 1590 600Q1760 560 1850 680L1960 860z', '#cf8a5e') +
      path('M680 880C660 700 640 480 780 350C900 240 1130 220 1240 330C1340 430 1330 560 1290 660C1270 740 1262 800 1270 880H1160C1165 800 1190 700 1165 620C1140 555 1060 545 1020 610C985 680 1000 790 1010 880z', '#a5532f') +
      path('M680 880C660 700 640 480 780 350C850 288 930 262 1010 258C870 330 800 450 800 600C800 720 830 800 840 880z', '#7e3a20', 'opacity=".55"') +
      path('M700 520C860 480 1100 470 1310 510M690 600C800 575 900 570 985 575M1180 590C1230 590 1270 595 1300 600M1000 330C1080 320 1180 330 1240 350', 'none', 'stroke="#7e3a20" stroke-width="7" opacity=".5"') +
      path(ridge(870, 22, 8, 4), '#d79a63') + path(ridge(960, 26, 19, 3), '#b9764a');
  }

  function qatt() {
    var c = ['#d7263d', '#f2b134', '#1b7f6b', '#1c4e9c', '#f4ede0', '#17130f'], s = rect(0, 0, W, H, c[4]), i, x, k;
    function tri(y, h, w, a, b) { s += rect(0, y, W, h, a); for (i = 0; i * w < W + w; i++) s += poly([i * w, y + h, i * w + w / 2, y, i * w + w, y + h].join(' '), b[i % b.length]); }
    function line(y, h, a) { s += rect(0, y, W, h, a); }
    tri(0, 130, 120, c[5], [c[0], c[1], c[2], c[1]]); line(130, 16, c[4]); line(146, 26, c[3]); line(172, 16, c[4]);
    line(188, 70, c[5]); for (i = 0; i < 40; i++) s += rect(i * 48 + 8, 204, 32, 38, [c[1], c[0], c[4], c[2]][i % 4]);
    line(258, 14, c[4]);
    line(272, 330, c[0]);
    for (i = 0; i < 7; i++) { x = i * 320; [150, 118, 86, 54, 24].forEach(function (r, j) { k = [c[5], c[1], c[2], c[4], c[0]][j]; s += poly([x - r, 437, x, 437 - r, x + r, 437, x, 437 + r].join(' '), k); });
      s += poly([x + 160 - 60, 272, x + 220, 272, x + 160, 340].join(' '), c[3]) + poly([x + 100, 602, x + 220, 602, x + 160, 534].join(' '), c[3]) + poly([x + 132, 437, x + 160, 409, x + 188, 437, x + 160, 465].join(' '), c[1]); }
    line(602, 14, c[4]); tri(616, 100, 80, c[2], [c[1], c[4]]); line(716, 14, c[5]); line(730, 40, c[1]); line(770, 14, c[5]);
    line(784, 90, c[4]); for (i = 0; i < 48; i++) s += rect(i * 40, 784, 12, 90, [c[0], c[5], c[3]][i % 3]);
    line(874, 14, c[5]); tri(888, 192, 192, c[3], [c[0], c[1], c[5], c[2]]);
    return s;
  }

  function hijaz() {
    var s = sky(['#8ec3d8', '#cfe3df', '#f4e3c2']), i, j, k, cols = [[0, 380, '#efe3cc', '#2d7a78'], [380, 420, '#e2cfad', '#6b4423'], [800, 400, '#f3ead8', '#3c6e4d'], [1200, 360, '#dcc4a0', '#8a4b2a'], [1560, 360, '#efe3cc', '#2f5d86']], tops = [220, 120, 250, 90, 200];
    cols.forEach(function (c, n) {
      var x = c[0], w = c[1], t = tops[n];
      s += rect(x, t, w, 800 - t + 120, c[2]) + rect(x, t, w, 22, '#fff', 'opacity=".5"') + rect(x + w - 26, t, 26, 920 - t, '#000', 'opacity=".09"') + crenel(x, t, w, 9, 26, c[2]);
      for (j = 0; j * 235 + t + 60 < 660; j++) for (i = 0; i < 2; i++) {
        var a = x + 40 + i * (w / 2 - 12), b = t + 60 + j * 235, ww = w / 2 - 75;
        s += poly([a - 12, b, a + ww + 12, b, a + ww, b - 24, a, b - 24].join(' '), c[3]) + rect(a, b, ww, 158, c[3]) + rect(a + 9, b + 12, ww - 18, 80, '#1d140d', 'opacity=".55"');
        for (k = 0; k < 9; k++) s += path('M' + (a + 9 + k * (ww - 18) / 8) + ' ' + (b + 12) + 'v80', 'none', 'stroke="' + c[3] + '" stroke-width="5"');
        for (k = 1; k < 5; k++) s += rect(a + 9, b + 12 + k * 16, ww - 18, 4, c[3]);
        s += rect(a + 9, b + 102, ww - 18, 44, '#fff', 'opacity=".16"') + poly([a, b + 158, a + ww, b + 158, a + ww - 22, b + 184, a + 22, b + 184].join(' '), c[3], 'opacity=".85"');
      }
      s += path('M' + (x + w / 2 - 55) + ' 920V780Q' + (x + w / 2) + ' 700 ' + (x + w / 2 + 55) + ' 780V920z', c[3]) + rect(x + w / 2 - 3, 745, 6, 175, '#000', 'opacity=".35"');
    });
    return s + rect(0, 915, W, 165, '#b79a74') + rect(0, 915, W, 12, '#8f7450');
  }

  function geo() {
    var s = '<defs><radialGradient id="r"><stop offset="0" stop-color="#14614a"/><stop offset="1" stop-color="#06241c"/></radialGradient></defs>' + rect(0, 0, W, H, 'url(#r)'), g = '';
    for (var y = 0; y <= 5; y++) for (var x = 0; x <= 8; x++) {
      var cx = x * 240, cy = y * 240 - 60, a = 84;
      g += '<rect x="' + (cx - a) + '" y="' + (cy - a) + '" width="' + 2 * a + '" height="' + 2 * a + '"/><rect x="' + (cx - a) + '" y="' + (cy - a) + '" width="' + 2 * a + '" height="' + 2 * a + '" transform="rotate(45 ' + cx + ' ' + cy + ')"/><circle cx="' + cx + '" cy="' + cy + '" r="40"/><rect x="' + (cx + 78) + '" y="' + (cy + 78) + '" width="84" height="84" transform="rotate(45 ' + (cx + 120) + ' ' + (cy + 120) + ')"/>';
      s += circ(cx, cy, 15, '#d9b45b');
    }
    return s + '<g fill="none" stroke="#d9b45b" stroke-width="5" opacity=".9">' + g + '</g>';
  }

  function sea() {
    var s = sky(['#274b7a', '#6f8fb0', '#f0b98c', '#f7d6a4']) + circ(1320, 640, 85, '#fff0c9') + rect(0, 660, W, 420, '#1f5872'), r = rnd(31), i;
    for (i = 0; i < 60; i++) { var y = 680 + r() * 380; s += rect(Math.round(r() * W), Math.round(y), Math.round(50 + r() * 160), 4, '#bfe0e0', 'opacity="' + (.12 + r() * .25).toFixed(2) + '"'); }
    for (i = 0; i < 12; i++) s += rect(1320 - 110 + i * 7, 675 + i * 26, 220 - i * 14, 6, '#ffe6b0', 'opacity=".5"');
    s += path('M700 150Q520 420 430 700Q640 720 730 690z', '#f2e6cf') + path('M700 150Q640 430 640 712L730 690z', '#d8c6a3') + path('M760 300Q900 500 980 690Q860 715 760 695z', '#e8d9bb') + rect(722, 170, 14, 580, '#40261a');
    return s + path('M360 735Q700 800 1080 700Q1040 850 920 862H520Q420 850 360 735z', '#54301e') + path('M372 752Q700 815 1070 722', 'none', 'stroke="#c89a55" stroke-width="9"') + path('M480 885H960Q900 930 720 930T480 885z', '#0f3547', 'opacity=".6"');
  }

  function sarat() {
    var s = sky(['#9db8d4', '#d7dce4', '#f3dccb']), c = ['#aebccc', '#8ba1b2', '#648293', '#456a6c', '#2b4f47', '#16332b'];
    c.forEach(function (k, i) { s += path(ridge(430 + i * 105, 120 - i * 10, 90 + i * 17, 7 - (i > 3 ? 2 : 0)), k); });
    return s;
  }

  function minaret(x, b, h, w, c) {
    return rect(x - w / 2, b - h, w, h, c) + rect(x - w * .8, b - h * .55, w * 1.6, 18, c) + rect(x - w * .8, b - h, w * 1.6, 18, c) + rect(x - w * .32, b - h - 80, w * .64, 82, c) +
      path('M' + (x - w * .42) + ' ' + (b - h - 78) + 'Q' + x + ' ' + (b - h - 190) + ' ' + (x + w * .42) + ' ' + (b - h - 78) + 'z', c) + rect(x - 2, b - h - 180, 4, 50, c) + moon(x, b - h - 192, 13, c);
  }
  function mosque() {
    var s = sky(['#0f1f45', '#2d4a80', '#8a7aa0', '#e6a988']) + stars(90, 420, 5) + moon(1560, 210, 60, '#f5e6bd'), c = '#101a33', i;
    s += path(ridge(820, 30, 66, 5), '#4a4a72') + minaret(430, 900, 560, 64, c) + minaret(1490, 900, 560, 64, c) + rect(560, 640, 800, 280, c) + rect(700, 560, 520, 90, c);
    s += path('M730 565C690 420 860 370 960 250C1060 370 1230 420 1190 565z', c) + rect(957, 195, 6, 70, c) + moon(960, 180, 20, '#e6c36f');
    s += path('M570 645Q570 560 635 520Q700 560 700 645zM1220 645Q1220 560 1285 520Q1350 560 1350 645z', c);
    for (i = 0; i < 9; i++) { var x = 612 + i * 80; s += path('M' + x + ' 860V760Q' + (x + 26) + ' 700 ' + (x + 52) + ' 760V860z', '#f0bf67', 'opacity="' + (i === 4 ? 1 : .8) + '"'); }
    return s + rect(0, 895, W, 185, '#0a1124');
  }

  return [
    { id: 'sadu', n: 'نسيج السدو', s: 'تراث سعودي', f: sadu }, { id: 'najdi', n: 'بيت نجدي عند المغرب', s: 'زخارف نجدية', f: najdi },
    { id: 'palms', n: 'نخيل الواحة', s: 'طبيعة', f: palms }, { id: 'night', n: 'هلال فوق الكثبان', s: 'صحراء', f: night },
    { id: 'alula', n: 'جبل الفيل', s: 'العُلا', f: alula }, { id: 'qatt', n: 'القط العسيري', s: 'تراث عسير', f: qatt },
    { id: 'hijaz', n: 'رواشين الحجاز', s: 'جدة التاريخية', f: hijaz }, { id: 'geo', n: 'زخرفة إسلامية', s: 'هندسة', f: geo },
    { id: 'sea', n: 'سنبوك عند الغروب', s: 'البحر', f: sea }, { id: 'sarat', n: 'جبال السروات', s: 'طبيعة', f: sarat },
    { id: 'mosque', n: 'مآذن وقت العشاء', s: 'مساجد', f: mosque }
  ].map(function (a) {
    var u; a.url = function () { return u || (u = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice">' + a.f() + '</svg>')); };
    return a;
  });
})();
