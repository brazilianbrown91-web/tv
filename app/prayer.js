/* حساب مواقيت الصلاة فلكيًا بدون إنترنت. كل النتائج بالـ epoch ms */
var Prayer = (function () {
  var R = Math.PI / 180;
  function sin(d) { return Math.sin(d * R); }
  function cos(d) { return Math.cos(d * R); }
  function tan(d) { return Math.tan(d * R); }
  function fix(a, n) { a = a % n; return a < 0 ? a + n : a; }

  // f: زاوية الفجر، i: زاوية العشاء، im: دقائق العشاء بعد المغرب، r: دقائقها في رمضان
  var METHODS = {
    uqu: { n: 'أم القرى (السعودية)', f: 18.5, im: 90, r: 120 },
    gulf: { n: 'الإمارات ودول الخليج', f: 18.2, i: 18.2 },
    kuwait: { n: 'الكويت', f: 18, i: 17.5 },
    qatar: { n: 'قطر', f: 18, im: 90 },
    egypt: { n: 'الهيئة المصرية', f: 19.5, i: 17.5 },
    mwl: { n: 'رابطة العالم الإسلامي', f: 18, i: 17 },
    karachi: { n: 'جامعة كراتشي', f: 18, i: 18 }
  };

  function sun(jd) {
    var D = jd - 2451545;
    var g = fix(357.529 + 0.98560028 * D, 360), q = fix(280.459 + 0.98564736 * D, 360);
    var L = fix(q + 1.915 * sin(g) + 0.02 * sin(2 * g), 360), e = 23.439 - 0.00000036 * D;
    var ra = fix(Math.atan2(cos(e) * sin(L), cos(L)) / R / 15, 24);
    var eqt = q / 15 - ra;
    if (eqt > 12) eqt -= 24; if (eqt < -12) eqt += 24;
    return { d: Math.asin(sin(e) * sin(L)) / R, e: eqt };
  }

  function times(y, m, d, lat, lng, method, ramadan) {
    var M = METHODS[method] || METHODS.uqu, day = Date.UTC(y, m - 1, d);
    var jd = day / 86400000 + 2440587.5 - lng / 360;
    function noon(t) { return 12 - sun(jd + t / 24).e; }
    function at(angle, t, dir) {
      var dec = sun(jd + t / 24).d;
      return noon(t) + dir * Math.acos((-sin(angle) - sin(dec) * sin(lat)) / (cos(dec) * cos(lat))) / R / 15;
    }
    function asr(t) {
      var dec = sun(jd + t / 24).d;
      return at(-Math.atan(1 / (1 + tan(Math.abs(lat - dec)))) / R, t, 1);
    }
    var fajr = at(M.f, 5, -1), dhuhr = noon(12), as = asr(15), mag = at(0.833, 18, 1);
    var isha = M.im ? mag + ((ramadan && M.r) || M.im) / 60 : at(M.i, 19, 1);
    return [fajr, dhuhr, as, mag, isha].map(function (h, i) {
      return Math.round((day + (h - lng / 15) * 3600000) / 60000) * 60000 + (i === 1 ? 60000 : 0); // دقيقة احتياط بعد الزوال
    });
  }
  return { times: times, METHODS: METHODS };
})();
if (typeof module !== 'undefined') module.exports = Prayer;
