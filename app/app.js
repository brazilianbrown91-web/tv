/* متوافق مع متصفحات التلفزيونات القديمة: بدون async/await أو ?. */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var NAMES = ['الفجر', 'الظهر', 'العصر', 'المغرب', 'العشاء'];
  var DAYS = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  var MON = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  var HMON = ['محرم', 'صفر', 'ربيع الأول', 'ربيع الآخر', 'جمادى الأولى', 'جمادى الآخرة', 'رجب', 'شعبان', 'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة'];

  /* ---------- الإعدادات ---------- */
  var S = { city: null, method: 'auto', h24: false, idle: 5, rotate: 10, dim: 60, pre: 10, sound: true, adj: [0, 0, 0, 0, 0], msg: '', act: 'alert', say: true, auto: false, autoFajr: true, testAt: 0, vol: 100, on: { weather: true, azkar: true, events: true, msg: true }, fav: ['youtube', 'shahid', 'netflix', 'live', 'photos', 'web'], art: 'sadu', src: 'both', az: {} };
  try { var saved = JSON.parse(localStorage.getItem('homescreen') || '{}'); Object.keys(saved).forEach(function (k) { S[k] = saved[k]; }); if (saved.adhan && !saved.act) S.act = 'adhan'; delete S.adhan; } catch (e) { }
  ['weather', 'azkar', 'events', 'msg'].forEach(function (k) { if (S.on[k] === undefined) S.on[k] = true; });
  function save() { try { localStorage.setItem('homescreen', JSON.stringify(S)); } catch (e) { } }
  function findCity(n) { return CITIES.filter(function (c) { return c.n === n; })[0]; }
  function city() {
    if (findCity(S.city)) return findCity(S.city);
    var tz = ''; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) { }
    return CITIES.filter(function (c) { return c.tz === tz; })[0] || CITIES[0];
  }

  /* ---------- الوقت ---------- */
  // ?now=2026-12-05T18:20:00+03:00 لتجربة أي وقت
  var q = /[?&]now=([^&]+)/.exec(location.search), shift = q ? new Date(decodeURIComponent(q[1])).getTime() - Date.now() : 0;
  if (isNaN(shift)) shift = 0;
  function now() { return Date.now() + shift; }
  var fmts = {};
  function parts(t, tz, cal) {
    var k = tz + cal, o = {};
    if (!fmts[k]) fmts[k] = new Intl.DateTimeFormat('en-US-u-nu-latn' + (cal ? '-ca-' + cal : ''), { timeZone: tz, year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hour12: false });
    fmts[k].formatToParts(new Date(t)).forEach(function (p) { o[p.type] = parseInt(p.value, 10); });
    o.hour = o.hour % 24; return o;
  }
  function hijri(t, tz) { try { return parts(t, tz, 'islamic-umalqura'); } catch (e) { return null; } }
  function p2(n) { return (n < 10 ? '0' : '') + n; }
  function clock(t) { var p = parts(t, city().tz, ''); return { t: (S.h24 ? p2(p.hour) : (p.hour % 12 || 12)) + ':' + p2(p.minute), a: S.h24 ? '' : (p.hour < 12 ? 'ص' : 'م'), h: p.hour }; }
  function count(n, one, two, few) { return n === 1 ? one : n === 2 ? two : n + ' ' + (n % 100 >= 3 && n % 100 <= 10 ? few : one); }
  function mins(m) {
    var h = Math.floor(m / 60), r = m % 60, a = [];
    if (h) a.push(count(h, 'ساعة', 'ساعتين', 'ساعات'));
    if (r || !h) a.push(count(r, 'دقيقة', 'دقيقتين', 'دقائق'));
    return a.join(' و');
  }

  var pcache = {};
  function prayers(t) {
    var c = city(), p = parts(t, c.tz, ''), m = S.method === 'auto' ? c.m : S.method, key = [c.n, m, p.year, p.month, p.day, S.adj].join();
    if (!pcache[key]) {
      var hj = hijri(t, c.tz);
      pcache = pcache.n > 20 ? {} : pcache; pcache.n = (pcache.n || 0) + 1;
      pcache[key] = Prayer.times(p.year, p.month, p.day, c.lat, c.lng, m, hj && hj.month === 9).map(function (x, i) { return x + S.adj[i] * 60000; });
    }
    return pcache[key];
  }
  function nextPrayer(t) {
    var a = prayers(t), i;
    for (i = 0; i < 5; i++) if (a[i] > t) return { i: i, t: a[i], today: true };
    return { i: 0, t: prayers(t + 86400000)[0], today: false };
  }
  function isNight(t) { var a = prayers(t); return t >= a[4] || t < a[0]; }

  /* ---------- الشاشات والتنقل ---------- */
  var cur = 'home', last = {}, lastKey = Date.now(), pageBack = null, pageRender = null;
  function layer() { return $('alert').className ? $('alert') : $('modal').className ? $('modal') : $(cur); }
  function focusables(root) { return [].slice.call(root.querySelectorAll('.f')).filter(function (e) { return e.offsetWidth; }); }
  function focus(el) { if (!el) return; el.focus(); if (el.scrollIntoView && $('pbody').contains(el)) { var b = $('pbody'), y = el.offsetTop - b.offsetTop; if (y < b.scrollTop + 20 || y + el.offsetHeight > b.scrollTop + b.clientHeight - 20) b.scrollTop = y - 250; } }
  function show(id) {
    if ($(cur).contains(document.activeElement)) last[cur] = document.activeElement;
    cur = id;
    ['home', 'wall', 'azkar', 'page'].forEach(function (s) { $(s).className = 'scr' + (s === id ? ' on' : ''); });
    if (document.activeElement) document.activeElement.blur();
    if (id === 'home') focus(last.home && document.contains(last.home) ? last.home : $('apps').firstChild);
  }
  function move(dir) {
    var L = layer(), list = focusables(L), a = document.activeElement;
    if (!L.contains(a) || list.indexOf(a) < 0) return focus(list[0]);
    var r = a.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, best, bs = 1e9;
    list.forEach(function (e) {
      if (e === a) return;
      var b = e.getBoundingClientRect(), dx = b.left + b.width / 2 - cx, dy = b.top + b.height / 2 - cy, main, cross, gap;
      if (dir === 'left' || dir === 'right') { main = dir === 'left' ? -dx : dx; cross = Math.abs(dy); if (cross > (r.height + b.height) / 2) return; }
      else { main = dir === 'up' ? -dy : dy; gap = Math.max(0, Math.abs(dx) - (r.width + b.width) / 2); cross = gap * 2 + Math.abs(dx) * .3; if (main < (r.height + b.height) / 4) return; }
      if (main <= 2) return;
      if (main + cross * 1.2 < bs) { bs = main + cross * 1.2; best = e; }
    });
    if (best) focus(best);
  }
  function back() {
    if ($('alert').className) return closeAlert();
    if ($('modal').className) return closeModal();
    if (cur === 'home') return openWall();
    if (cur === 'page' && pageBack) { var b = pageBack; pageBack = null; return b(); }
    show('home');
  }
  window.tvBack = back; // يناديها زر الرجوع في أندرويد

  document.addEventListener('keydown', function (e) {
    var k = e.keyCode, input = e.target.tagName === 'INPUT', dir = { 37: 'left', 38: 'up', 39: 'right', 40: 'down' }[k];
    lastKey = Date.now(); wake();
    if (k === 461 || k === 27 || k === 10009 || (k === 8 && !input)) { e.preventDefault(); return back(); }
    if (input && (dir === 'left' || dir === 'right')) return;
    if (input && (k === 13 || dir === 'down')) { e.preventDefault(); return focus($('mbox').querySelector('.pri')); }
    if (cur === 'wall' && layer() === $('wall')) {
      if (dir === 'left') step(1); else if (dir === 'right') step(-1); else if (dir === 'up') artPicker(); else if (k === 13 || k === 32) show('home'); else if (dir !== 'down') return;
      return e.preventDefault();
    }
    if (cur === 'azkar' && layer() === $('azkar') && document.activeElement === $('azcount') && (dir === 'left' || dir === 'right')) { azGo(dir === 'left' ? 1 : -1); return e.preventDefault(); }
    var a = document.activeElement;
    if (a && a.onstep && (dir === 'left' || dir === 'right')) { a.onstep(dir === 'left' ? 1 : -1); return e.preventDefault(); }
    if (dir) { e.preventDefault(); move(dir); }
  });
  ['mousemove', 'click', 'touchstart'].forEach(function (n) { document.addEventListener(n, function () { lastKey = Date.now(); wake(); }); });

  function wake() { $('whint').style.opacity = 1; clearTimeout(wake.t); wake.t = setTimeout(function () { $('whint').style.opacity = 0; }, 6000); }
  function toast(html, ms) { $('toast').textContent = html; $('toast').className = 'on'; clearTimeout(toast.t); toast.t = setTimeout(function () { $('toast').className = ''; }, ms || 4000); }
  function el(tag, cls, html, fn) { var e = document.createElement(tag); e.className = cls || ''; if (html) e.innerHTML = html; if (fn) e.addEventListener('click', fn); return e; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function openModal() { last.modal = document.activeElement; $('modal').className = 'on'; }
  function closeModal() { $('modal').className = ''; if (cur !== 'wall') focus(document.contains(last.modal) ? last.modal : focusables($(cur))[0]); }

  function page(title, sub, render, onback) {
    var wasHome = cur === 'home'; if (wasHome) last.home = document.activeElement;
    pageBack = onback || null; pageRender = render;
    $('ptitle').textContent = title; $('psub').textContent = sub || '';
    $('pbody').innerHTML = ''; $('pbody').scrollTop = 0; render($('pbody'));
    show('page'); focus($('pbody').querySelector('.sel') || focusables($('pbody'))[0]);
  }
  function rerender() { var i = focusables($('pbody')).indexOf(document.activeElement), y = $('pbody').scrollTop; $('pbody').innerHTML = ''; pageRender($('pbody')); $('pbody').scrollTop = y; var l = focusables($('pbody')); focus(l[Math.max(0, Math.min(i, l.length - 1))]); }

  /* ---------- التطبيقات ---------- */
  var native = window.NativeTV, installed = [];
  if (native) try { installed = JSON.parse(native.listApps()).map(function (a) { return { id: 'pk:' + a.p, n: a.n, c: '#1a2438', img: a.i, pk: a.p, t: a.i ? '' : a.n }; }); } catch (e) { }
  function allApps() { return APPS.concat(installed); }
  function appById(id) { return allApps().filter(function (a) { return a.id === id; })[0]; }
  function launch(a, auto) {
    if (a.go === 'photos') return photosPage();
    if (native && a.live && native.live) return native.live(a.live, a.u);
    if (native) { if (!native.launch(a.pk || '', a.kw || '', a.u || '')) toast('ما لقيت ' + a.n + ' على التلفزيون'); return; }
    if (window.PalmServiceBridge) {
      var b = new window.PalmServiceBridge(); b.onservicecallback = function (r) { try { if (JSON.parse(r).returnValue === false) toast('ما قدرت أفتح ' + a.n); } catch (e) { } };
      return b.call('luna://com.webos.applicationManager/launch', JSON.stringify(a.lg ? { id: a.lg } : { id: 'com.webos.app.browser', params: { target: a.u } }));
    }
    if (!window.open(a.u, '_blank')) { if (auto) toast('المتصفح منع فتح ' + a.n + ' تلقائيًا'); else location.href = a.u; }
  }
  function tile(a, fn, star) {
    var e = el('button', 'app f', '<span>' + (star ? '<em>★</em>' : '') + (a.i ? icon(a.i) : esc(a.t || '')) + '</span><b>' + esc(a.n) + '</b>', fn), s = e.firstChild.style;
    s.background = a.c; if (a.tc) { s.color = a.tc; s.fontSize = '64px'; }
    if (a.img) { s.backgroundImage = 'url(' + a.img + ')'; s.backgroundSize = 'cover'; s.backgroundPosition = 'center'; }
    return e;
  }
  function drawApps() {
    $('apps').innerHTML = '';
    S.fav.map(appById).filter(Boolean).slice(0, 6).forEach(function (a) { $('apps').appendChild(tile(a, function () { launch(a); })); });
    $('apps').appendChild(tile({ n: 'كل التطبيقات', c: 'linear-gradient(135deg,#36415c,#1b2338)', i: 'grid' }, appsPage));
  }
  function appsPage() {
    var edit = false;
    page('كل التطبيقات', 'اختر لين 6 تطبيقات تظهر في الرئيسية', function (b) {
      b.appendChild(el('button', 'btn f' + (edit ? ' pri' : ''), edit ? 'تم' : 'تعديل المفضلة', function () { edit = !edit; rerender(); }));
      var g = el('div', 'grid'); b.appendChild(g);
      allApps().forEach(function (a) {
        var i = S.fav.indexOf(a.id);
        g.appendChild(tile(a, function () {
          if (!edit) return launch(a);
          if (i >= 0) S.fav.splice(i, 1); else if (S.fav.length >= 6) return toast('المفضلة ممتلئة، شيل واحد أول'); else S.fav.push(a.id);
          save(); drawApps(); rerender();
        }, i >= 0));
      });
    });
  }

  /* ---------- البطاقات والمناسبات ---------- */
  var evs = [], evKey = '', evI = 0;
  function events(t) {
    var c = city(), p = parts(t, c.tz, ''), key = c.n + p.year + '/' + p.month + '/' + p.day;
    if (key === evKey) return evs;
    evKey = key; evs = [];
    var list = EVENTS.filter(function (e) { return !e.sa || c.tz === 'Asia/Riyadh'; }), seen = {}, base = Date.UTC(p.year, p.month - 1, p.day, 12);
    for (var d = 0; d < 370; d++) {
      var x = base + d * 86400000, h = hijri(x, 'UTC'), u = new Date(x);
      list.forEach(function (e) {
        if (!seen[e.n] && ((e.h && h && h.month === e.h[0] && h.day === e.h[1]) || (e.g && u.getUTCMonth() + 1 === e.g[0] && u.getUTCDate() === e.g[1]))) { seen[e.n] = 1; evs.push({ n: e.n, d: d }); }
      });
    }
    return evs;
  }
  function period(t) { var a = prayers(t); return t >= a[0] && t < a[2] ? 'morning' : 'evening'; }
  function drawCards() {
    var t = now(), m = period(t) === 'morning', ev = events(t), e = ev.length ? ev[evI % ev.length] : null, art = wallItem(), f = [].indexOf.call($('cards').children, document.activeElement);
    var cs = [
      S.on.azkar && [m ? 'sun' : 'moon', '#4a4025', '#f1cf7a', m ? 'أذكار الصباح' : 'أذكار المساء', 'دقيقتين مع الذكر', function () { openAzkar(period(now())); }],
      ['wall', '', '', 'اللوحة الجدارية', art.n, openWall],
      S.on.events && ['cal', '#11402f', '#4fd6a0', e ? (e.d ? e.n + ' بعد ' + count(e.d, 'يوم', 'يومين', 'أيام') : e.n + ' اليوم') : 'المناسبات', 'OK للمناسبة التالية', function () { evI++; drawCards(); }],
      S.on.msg && ['msg', '#2a2f63', '#a9b4ff', 'رسالة العائلة', S.msg ? '«' + S.msg + '»' : 'اكتب رسالة لأهل البيت', editMsg]
    ].filter(Boolean);
    $('cards').innerHTML = '';
    cs.forEach(function (c) {
      var wall = c[0] === 'wall';
      var b = el('button', 'card f', '<span>' + (wall ? '' : icon(c[0])) + '</span><div><b>' + esc(c[3]) + '</b><i>' + esc(c[4]) + '</i></div>', c[5]);
      b.firstChild.style.cssText = wall ? '' : 'background:' + c[1] + ';color:' + c[2];
      if (wall) b.firstChild.style.backgroundImage = 'url("' + art.u + '")';
      $('cards').appendChild(b);
    });
    if (f >= 0) ($('cards').children[f] || $('cards').lastChild).focus();
  }
  function editMsg() {
    openModal(); $('mbox').innerHTML = '<h1>رسالة لأهل البيت</h1><input class="f" id="mtext" maxlength="120" placeholder="مثال: عشا الوالدة الجمعة الساعة 8">';
    $('mtext').value = S.msg;
    $('mbox').appendChild(el('button', 'btn pri f', 'حفظ', function () { S.msg = $('mtext').value.trim(); save(); closeModal(); drawCards(); tick(true); focus($('cards').lastChild); }));
    $('mbox').appendChild(el('button', 'btn f', 'مسح', function () { S.msg = ''; save(); closeModal(); drawCards(); tick(true); focus($('cards').lastChild); }));
    focus($('mtext'));
  }

  /* ---------- الأذكار ---------- */
  var az = 'morning', azI = 0, azN = 0;
  function openAzkar(k) { az = k; azI = 0; azN = 0; if (cur !== 'azkar') show('azkar'); drawAz(); focus($('azcount')); }
  function drawAz() {
    var L = AZKAR[az], z = L[azI], n = z[0].length;
    $('aztitle').textContent = az === 'morning' ? 'أذكار الصباح' : 'أذكار المساء';
    [].forEach.call(document.querySelectorAll('[data-az]'), function (b) { b.className = 'chip f' + (b.getAttribute('data-az') === az ? ' sel' : ''); });
    $('aztext').textContent = z[0]; $('aztext').style.fontSize = (n > 330 ? 38 : n > 170 ? 44 : n > 90 ? 52 : 64) + 'px';
    $('azpos').textContent = (azI + 1) + ' من ' + L.length;
    $('azcount').textContent = z[1] - azN || '✓'; $('azcount').className = 'f' + (azN >= z[1] ? ' done' : '');
  }
  function azGo(d) { var i = azI + d; if (i < 0 || i >= AZKAR[az].length) return; azI = i; azN = 0; drawAz(); }
  $('azcount').addEventListener('click', function () {
    if (azN >= AZKAR[az][azI][1]) return;
    azN++; drawAz();
    if (azN < AZKAR[az][azI][1]) return;
    if (azI < AZKAR[az].length - 1) { var i = azI, k = az; setTimeout(function () { if (azI === i && az === k) azGo(1); }, 600); }
    else toast('تقبّل الله، خلصت الأذكار');
  });
  [].forEach.call(document.querySelectorAll('[data-az]'), function (b) { b.addEventListener('click', function () { openAzkar(b.getAttribute('data-az')); }); });

  /* ---------- الأذان ---------- */
  // المصدر: ملف يضيفه المستخدم، وإلا web/adhan.mp3 (والفجر web/adhan-fajr.mp3) إن وُجد
  var ADHAN = { adhan: { file: 'adhan.mp3' }, fajr: { file: 'adhan-fajr.mp3' } }, voice = null, pickFor = 'adhan';
  Object.keys(ADHAN).forEach(function (k) { var a = new Audio(); a.preload = 'metadata'; a.onloadedmetadata = function () { ADHAN[k].ok = true; }; a.src = ADHAN[k].file; });
  function adhanSrc(i) {
    function src(a) { return a.own || (a.ok ? a.file : ''); }
    return (i === 0 && src(ADHAN.fajr)) || src(ADHAN.adhan);
  }
  var ringId = 0;
  function stopAdhan() { ringId++; clearTimeout(ring.t); if (voice) { voice.onerror = voice.onended = null; voice.pause(); voice = null; } }
  function play(u, next) {
    var v = voice = new Audio(u), over = false; v.volume = S.vol / 100;
    function end() { if (over || voice !== v) return; over = true; voice = null; next(); }
    v.onended = v.onerror = end;
    var p = v.play(); if (p && p.catch) p.catch(end);
  }
  // الترتيب: نغمة، ثم «حان الآن وقت صلاة ...»، ثم الأذان أو فتح القناة
  function ring(i, done) {
    stopAdhan(); chime();
    var id = ringId;
    function adhan() { var u = S.act === 'adhan' && adhanSrc(i); if (u) play(u, done); else done(); }
    ring.t = setTimeout(function () { if (id !== ringId) return; if (S.say) play('voice/' + i + '.mp3', function () { ring.t = setTimeout(adhan, 700); }); else adhan(); }, S.sound ? 3200 : 300);
  }
  $('afile').addEventListener('change', function () {
    var f = this.files[0], k = pickFor; this.value = ''; if (!f) return;
    var u = URL.createObjectURL(f), t = new Audio();
    t.onerror = function () { toast('هذا الملف ما يشتغل كصوت'); };
    t.onloadedmetadata = function () {
      if (!db) return toast('تعذّر حفظ الملف');
      var tx = db.transaction('photos', 'readwrite'); tx.objectStore('photos').put({ id: k, blob: f });
      tx.oncomplete = function () { ADHAN[k].own = u; if (k === 'adhan' && S.act === 'alert') { S.act = 'adhan'; save(); } toast('انحفظ صوت الأذان'); if (cur === 'page') rerender(); };
      tx.onabort = function () { toast('تعذّر حفظ الملف'); };
    };
    t.src = u;
  });

  /* ---------- صور العائلة (تنحفظ على الجهاز فقط) ---------- */
  var db = null, photos = [];
  try {
    var rq = indexedDB.open('homescreen', 1);
    rq.onupgradeneeded = function () { rq.result.createObjectStore('photos', { keyPath: 'id' }); };
    rq.onsuccess = function () { db = rq.result; db.transaction('photos').objectStore('photos').openCursor().onsuccess = function (e) { var c = e.target.result; if (c) { if (ADHAN[c.value.id]) ADHAN[c.value.id].own = URL.createObjectURL(c.value.blob); else addPhoto(c.value); c.continue(); } else { drawCards(); setBg(); } }; };
  } catch (e) { }
  function addPhoto(p) { photos.push({ id: 'ph' + p.id, key: p.id, n: 'صور العائلة', s: 'ذكرياتكم', u: URL.createObjectURL(p.blob) }); }
  $('file').addEventListener('change', function () {
    var files = [].slice.call(this.files), left = files.length, bad = 0; this.value = ''; if (!left) return;
    function done() { if (--left) return; toast(bad ? 'تعذّر حفظ ' + bad + ' من الصور' : 'انضافت الصور'); if ($('ptitle').textContent === 'صور العائلة' && cur === 'page') rerender(); }
    files.forEach(function (f, i) {
      var im = new Image(), u = URL.createObjectURL(f);
      im.onerror = function () { bad++; done(); };
      im.onload = function () {
        var k = Math.min(1, 1920 / im.width, 1920 / im.height), c = document.createElement('canvas'); c.width = im.width * k; c.height = im.height * k;
        c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u);
        c.toBlob(function (b) {
          if (!db || !b) { bad++; return done(); }
          var p = { id: Date.now() * 100 + i, blob: b }, tx = db.transaction('photos', 'readwrite'); tx.objectStore('photos').put(p);
          tx.oncomplete = function () { addPhoto(p); done(); }; tx.onabort = function () { bad++; done(); };
        }, 'image/jpeg', .88);
      };
      im.src = u;
    });
  });
  function photosPage() {
    var del = false;
    page('صور العائلة', 'تنحفظ على هذا الجهاز فقط، وتظهر ضمن اللوحة الجدارية', function (b) {
      b.appendChild(el('button', 'btn pri f', 'إضافة صور', function () { $('file').click(); }));
      if (photos.length) b.appendChild(el('button', 'btn f', del ? 'إلغاء الحذف' : 'حذف صور', function () { del = !del; rerender(); }));
      if (!photos.length) b.appendChild(el('div', 'sec', 'ما فيه صور للحين.'));
      var g = el('div', 'grid'); b.appendChild(g);
      photos.forEach(function (p) {
        var e = el('button', 'pic f', '<span></span>' + (del ? 'اضغط للحذف' : ''), function () {
          if (!del) { S.art = p.id; save(); return openWall(); }
          db.transaction('photos', 'readwrite').objectStore('photos').delete(p.key); photos.splice(photos.indexOf(p), 1); rerender();
        });
        e.firstChild.style.backgroundImage = 'url(' + p.u + ')'; g.appendChild(e);
      });
    });
  }

  /* ---------- اللوحة الجدارية ---------- */
  var arts = ART.map(function (a) { return { id: a.id, n: a.n, s: a.s, get u() { return a.url(); } }; }), wallAt = 0, front = 'w1';
  function wallList() { return S.src === 'photos' && photos.length ? photos : S.src === 'art' ? arts : arts.concat(photos); }
  function wallItem() { return arts.concat(photos).filter(function (a) { return a.id === S.art; })[0] || arts[0]; }
  function drawWall() {
    var a = wallItem(), L = wallList(), next = front === 'w1' ? 'w2' : 'w1', im = $(next);
    wallAt = Date.now(); $('wname').textContent = a.n; $('wsub').textContent = a.s + ' · ' + (L.indexOf(a) + 1 || 1) + ' من ' + L.length;
    im.onload = function () { im.className = 'wimg on'; $(front).className = 'wimg'; front = next; };
    im.src = a.u;
  }
  function setBg() {
    var im = new Image(); im.onload = function () { var c = $('bg').getContext('2d'), k = Math.max(96 / im.width, 54 / im.height); c.drawImage(im, (96 - im.width * k) / 2, (54 - im.height * k) / 2, im.width * k, im.height * k); };
    im.src = wallItem().u;
  }
  function step(d) { var L = wallList(), i = L.indexOf(wallItem()); S.art = L[(i + d + L.length) % L.length].id; save(); drawWall(); setBg(); drawCards(); }
  function openWall() { show('wall'); drawWall(); setBg(); drawCards(); wake(); tick(true); }
  $('wall').addEventListener('click', function () { if (cur === 'wall') show('home'); });
  function artPicker() {
    page('اختر لوحة', '', function (b) {
      var g = el('div', 'grid'); b.appendChild(g);
      arts.concat(photos).forEach(function (a) {
        var e = el('button', 'pic f' + (a.id === S.art ? ' sel' : ''), '<span></span>' + esc(a.n), function () { S.art = a.id; save(); openWall(); });
        e.firstChild.style.backgroundImage = 'url("' + a.u + '")'; g.appendChild(e);
      });
    }, openWall);
  }

  /* ---------- الإعدادات ---------- */
  function cityPage() {
    page('اختر مدينتك', 'المواقيت والطقس حسب المدينة', function (b) {
      var g = el('div', 'grid'); b.appendChild(g);
      CITIES.forEach(function (c) { g.appendChild(el('button', 'city f' + (c === city() ? ' sel' : ''), esc(c.n), function () { S.city = c.n; save(); fired = {}; schedule(); weather(); tick(true); drawCards(); settings(); })); });
    }, settings);
  }
  function actName() { var a = appById(S.act); return a ? 'يفتح ' + a.n : S.act === 'adhan' ? 'يأذن' : 'تنبيه على الشاشة'; }
  function actPage() {
    page('وش يصير عند دخول الوقت؟', 'اختر الأذان، أو قناة أو تطبيق ينفتح لحاله', function (b) {
      function add(id, n) { b.appendChild(el('button', 'btn f' + (S.act === id ? ' pri sel' : ''), n, function () { if (id === 'adhan' && !adhanSrc(1)) toast('باقي تختار ملف صوت الأذان من الإعدادات', 7000); S.act = id; save(); settings(); })); }
      add('alert', 'تنبيه على الشاشة'); add('adhan', 'يأذن');
      var g = el('div', 'grid'); b.appendChild(g);
      var first = ['makkah', 'madinah', 'live'];
      allApps().filter(function (a) { return !a.go; }).sort(function (x, y) { return (first.indexOf(y.id) >= 0) - (first.indexOf(x.id) >= 0); }).forEach(function (a) {
        g.appendChild(tile(a, function () { S.act = a.id; save(); settings(); }, S.act === a.id));
      });
    }, settings);
  }
  // يعطي أندرويد مواعيد أسبوعين قدام عشان يشغّل الشاشة حتى لو التطبيق مقفول
  function schedule() {
    if (!native || !native.schedule) return;
    var t = now(), out = [], d;
    if (S.auto) {
      for (d = 0; d < 14; d++) prayers(t + d * 86400000).forEach(function (p, i) { if (p > t && (i || S.autoFajr)) out.push(p); });
      if (S.testAt > t) out.push(S.testAt);
    }
    native.schedule(JSON.stringify(out.sort(function (a, b) { return a - b; })));
  }
  function settings() {
    page('الإعدادات', '', function (b) {
      function row(label, val, fn) { var r = el('button', 'row f', '<span>' + esc(label) + '</span><b>' + esc(val) + '</b>', function () { fn(1); }); r.onstep = fn; b.appendChild(r); }
      function opt(label, key, opts) {
        var i = 0; opts.forEach(function (o, j) { if (o[0] === S[key]) i = j; });
        row(label, opts[i][1], function (d) { S[key] = opts[(i + d + opts.length) % opts.length][0]; save(); rerender(); tick(true); schedule(); });
      }
      function m(n) { return [n, mins(n)]; }
      row('المدينة', city().n, cityPage);
      opt('نظام الساعة', 'h24', [[false, '12 ساعة'], [true, '24 ساعة']]);
      b.appendChild(el('div', 'sec', 'الصلاة'));
      opt('طريقة الحساب', 'method', [['auto', 'تلقائي حسب المدينة']].concat(Object.keys(Prayer.METHODS).map(function (k) { return [k, Prayer.METHODS[k].n]; })));
      opt('التنبيه قبل الأذان', 'pre', [[0, 'بدون'], m(5), m(10), m(15), m(20)]);
      opt('نغمة التنبيه', 'sound', [[true, 'مفعّلة'], [false, 'صامتة']]);
      opt('إعلان صوتي باسم الصلاة', 'say', [[true, 'مفعّل'], [false, 'موقوف']]);
      row('وش يصير عند دخول الوقت', actName(), actPage);
      if (native && native.schedule) {
        row('تشغيل الشاشة تلقائيًا للصلاة', S.auto ? 'مفعّل' : 'موقوف', function () {
          S.auto = !S.auto; save(); schedule(); rerender();
          if (S.auto && !native.canWake()) toast(native.askWake() ? 'فعّل الإذن لـ«شاشة بيتنا» ثم ارجع' : 'تلفزيونك ما يعرض صفحة الإذن، جرّب التشغيل التلقائي وشوف', 9000);
        });
        if (S.auto) {
          if (!native.canWake()) row('إذن الظهور فوق التطبيقات', 'ناقص، اضغط للتفعيل', function () { if (!native.askWake()) toast('تلفزيونك ما يعرض صفحة الإذن'); });
          opt('يشمل صلاة الفجر', 'autoFajr', [[true, 'نعم'], [false, 'لا']]);
          row('جرّب التشغيل التلقائي', 'بعد دقيقتين', function () { S.testAt = now() + 120000; save(); schedule(); toast('طفّ الشاشة الآن، والمفروض تشتغل لحالها بعد دقيقتين', 9000); });
        }
      }
      function pick(k) { return function () { pickFor = k; $('afile').click(); }; }
      function state(a) { return a.own ? 'ملفك' : a.ok ? 'المرفق مع التطبيق' : 'اختر ملف'; }
      row('صوت الأذان', state(ADHAN.adhan), pick('adhan'));
      row('صوت أذان الفجر', state(ADHAN.fajr), pick('fajr'));
      opt('مستوى صوت الإعلان والأذان', 'vol', [[25, '25%'], [50, '50%'], [75, '75%'], [100, '100%']]);
      row('تجربة تنبيه الصلاة', 'جرّب', function () { showAlert(nextPrayer(now())); });
      NAMES.forEach(function (n, i) { row('تعديل وقت ' + n, (S.adj[i] > 0 ? '+' : '') + S.adj[i] + ' دقيقة', function (d) { S.adj[i] = S.adj[i] + d > 15 ? -15 : S.adj[i] + d < -15 ? 15 : S.adj[i] + d; save(); rerender(); tick(true); schedule(); }); });
      b.appendChild(el('div', 'sec', 'المزايا الظاهرة على الشاشة'));
      [['weather', 'الطقس'], ['azkar', 'الأذكار'], ['events', 'المناسبات'], ['msg', 'رسالة العائلة']].forEach(function (x) {
        row(x[1], S.on[x[0]] ? 'مفعّل' : 'موقوف', function () { S.on[x[0]] = !S.on[x[0]]; save(); rerender(); drawCards(); tick(true); if (x[0] === 'weather') weather(); });
      });
      b.appendChild(el('div', 'sec', 'اللوحة الجدارية'));
      opt('تشتغل بعد خمول', 'idle', [m(1), m(2), m(5), m(10), m(30), [0, 'يدويًا فقط']]);
      opt('تتبدل كل', 'rotate', [m(1), m(5), m(10), m(30), m(60), [0, 'ما تتبدل']]);
      opt('المحتوى', 'src', [['both', 'اللوحات والصور'], ['art', 'اللوحات فقط'], ['photos', 'صور العائلة فقط']]);
      opt('تخفيف الإضاءة بعد العشاء', 'dim', [[0, 'بدون'], [30, 'خفيف'], [60, 'متوسط'], [80, 'قوي']]);
    });
  }
  $('gear').innerHTML = icon('gear'); $('gear').addEventListener('click', settings);

  /* ---------- الطقس (Open-Meteo، مجاني بدون مفتاح) ---------- */
  function wx(code, day) {
    if (code === 0) return ['صافي', day ? 'sun' : 'moon']; if (code <= 2) return ['غائم جزئيًا', 'cloud']; if (code === 3) return ['غائم', 'cloud'];
    if (code <= 48) return ['ضباب', 'fog']; if (code >= 95) return ['عواصف رعدية', 'bolt']; if (code >= 71 && code <= 77 || code === 85 || code === 86) return ['ثلوج', 'cloud']; return ['ممطر', 'rain'];
  }
  function drawWeather(w) { var x = wx(w.c, w.day); $('weather').innerHTML = icon(x[1]) + '<span>' + w.t + '° ' + x[0] + ' · بكرة ' + w.m + '°</span>'; $('weather').style.display = ''; }
  function weather() {
    if (!S.on.weather) { $('weather').style.display = 'none'; return; }
    var c = city(), old = null; try { old = JSON.parse(localStorage.getItem('weather')); } catch (e) { }
    if (old && old.n === c.n && Date.now() - old.at < 6 * 3600000) drawWeather(old); else $('weather').style.display = 'none';
    var x = new XMLHttpRequest(); x.open('GET', 'https://api.open-meteo.com/v1/forecast?latitude=' + c.lat + '&longitude=' + c.lng + '&current=temperature_2m,weather_code,is_day&daily=temperature_2m_max&forecast_days=2&timezone=auto');
    x.onload = function () {
      try {
        var j = JSON.parse(x.responseText), w = { n: c.n, at: Date.now(), t: Math.round(j.current.temperature_2m), c: j.current.weather_code, day: j.current.is_day, m: Math.round(j.daily.temperature_2m_max[1]) };
        if (city().n === c.n && S.on.weather) { localStorage.setItem('weather', JSON.stringify(w)); drawWeather(w); }
      } catch (e) { }
    };
    x.send();
  }
  function net() { var on = navigator.onLine; $('net').innerHTML = icon(on ? 'wifi' : 'off') + (on ? 'متصل' : 'غير متصل'); }
  window.addEventListener('online', function () { net(); weather(); }); window.addEventListener('offline', net);

  /* ---------- التنبيهات ---------- */
  var fired = {}, ac = null;
  function chime() {
    if (!S.sound) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.resume) ac.resume();
      [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) {
        var o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * .55; o.frequency.value = f; o.connect(g); g.connect(ac.destination);
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.22, t + .04); g.gain.exponentialRampToValueAtTime(.001, t + 2); o.start(t); o.stop(t + 2.1);
      });
    } catch (e) { }
  }
  function showAlert(p) {
    if (!$('alert').className) last.alert = document.activeElement;
    var c = clock(p.t); $('aname').textContent = 'صلاة ' + NAMES[p.i]; $('awhere').textContent = city().n + ' · ' + c.t + ' ' + c.a;
    $('toast').className = ''; $('alert').className = 'on'; focus($('aok')); clearTimeout(showAlert.o);
    var app = appById(S.act); ring(p.i, function () { if (app) showAlert.o = setTimeout(function () { closeAlert(); launch(app, true); }, 2000); });
    $('aact').textContent = app ? 'بيفتح ' + app.n + ' بعد لحظات' : ''; clearTimeout(showAlert.t); showAlert.t = setTimeout(closeAlert, 5 * 60000);
  }
  function closeAlert() { stopAdhan(); clearTimeout(showAlert.o); clearTimeout(showAlert.t); $('alert').className = ''; if (last.alert && document.contains(last.alert) && last.alert.focus) last.alert.focus(); }
  $('aok').addEventListener('click', closeAlert); document.querySelector('.aicon').innerHTML = icon('mosque');

  /* ---------- النبض ---------- */
  var lastMin = -1;
  function tick(force) {
    var t = now(), min = Math.floor(t / 60000), n = nextPrayer(t);
    prayers(t).forEach(function (p, i) { if (t >= p && t < p + 180000 && !fired[p]) { fired[p] = 1; showAlert({ i: i, t: p }); } });
    if (S.testAt && t >= S.testAt) { var late = t - S.testAt; S.testAt = 0; save(); if (late < 180000) showAlert({ i: n.i, t: n.t }); }
    var left = Math.ceil((n.t - t) / 60000);
    if (S.pre && left <= S.pre && !fired['b' + n.t]) { fired['b' + n.t] = 1; toast('صلاة ' + NAMES[n.i] + ' بعد ' + mins(left), 20000); chime(); }
    if (S.idle && cur !== 'wall' && Date.now() - lastKey > S.idle * 60000 && !$('alert').className) { $('modal').className = ''; openWall(); }
    if (cur === 'wall' && S.rotate && Date.now() - wallAt > S.rotate * 60000) step(1);
    if (min === lastMin && force !== true) return;
    var newMin = min !== lastMin; lastMin = min;

    var c = city(), k = clock(t), g = parts(t, c.tz, ''), h = hijri(t, c.tz), wd = new Date(Date.UTC(g.year, g.month - 1, g.day)).getUTCDay(), am = k.h >= 4 && k.h < 12;
    $('greet').textContent = am ? 'صباح الخير' : 'مساء الخير';
    $('sub').textContent = (S.on.msg && S.msg) || (am ? 'يوم جديد مبارك عليكم' : k.h < 17 ? 'نهاركم سعيد' : 'كل شي جاهز لسهرة هادئة');
    $('time').textContent = $('wtime').textContent = k.t; $('ampm').textContent = k.a;
    $('date').innerHTML = DAYS[wd] + ' ' + g.day + ' ' + MON[g.month - 1] + (h ? ' · <i>' + h.day + ' ' + HMON[h.month - 1] + ' ' + h.year + 'هـ</i>' : '');
    $('pcity').textContent = 'الصلاة القادمة · ' + c.n; $('pnext').textContent = NAMES[n.i] + ' ' + clock(n.t).t; $('pleft').textContent = 'بعد ' + mins(left);
    $('ptimes').innerHTML = prayers(t).map(function (p, i) { return '<div class="' + (n.today && n.i === i ? 'nx' : '') + '">' + NAMES[i] + '<b>' + clock(p).t + '</b></div>'; }).join('');
    $('wpray').textContent = NAMES[n.i] + ' بعد ' + mins(left);
    $('dim').style.opacity = isNight(t) ? S.dim / 100 : 0;
    // تحريك بسيط لحماية الشاشة من الاحتراق
    $('winfo').style.transform = 'translate(' + -(min % 5) * 12 + 'px,' + -(min % 3) * 10 + 'px)';
    if (newMin && min % 30 === 0) { weather(); schedule(); }
    if (newMin && cur === 'home') drawCards();
  }

  function fit() { var w = window.innerWidth, h = window.innerHeight, k = Math.min(w / 1920, h / 1080); $('stage').style.transform = 'translate(' + (w - 1920 * k) / 2 + 'px,' + (h - 1080 * k) / 2 + 'px) scale(' + k + ')'; }
  window.addEventListener('resize', fit); fit();
  function lock() { if (navigator.wakeLock && !document.hidden) navigator.wakeLock.request('screen').catch(function () { }); }
  document.addEventListener('visibilitychange', function () { if (!document.hidden) { lastKey = Date.now(); lock(); tick(true); } }); lock();

  schedule(); net(); weather(); drawApps(); drawCards(); setBg(); tick(true); show('home'); setInterval(tick, 1000);
})();
