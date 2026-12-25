var CITIES = [
  ['الرياض',24.7136,46.6753,'Asia/Riyadh','uqu'],['مكة المكرمة',21.4225,39.8262,'Asia/Riyadh','uqu'],['المدينة المنورة',24.4672,39.6112,'Asia/Riyadh','uqu'],
  ['جدة',21.4858,39.1925,'Asia/Riyadh','uqu'],['الدمام',26.4207,50.0888,'Asia/Riyadh','uqu'],['الخبر',26.2172,50.1971,'Asia/Riyadh','uqu'],
  ['الأحساء',25.3833,49.5866,'Asia/Riyadh','uqu'],['الطائف',21.2703,40.4158,'Asia/Riyadh','uqu'],['بريدة',26.3260,43.9750,'Asia/Riyadh','uqu'],
  ['عنيزة',26.0843,43.9935,'Asia/Riyadh','uqu'],['حائل',27.5114,41.7208,'Asia/Riyadh','uqu'],['تبوك',28.3835,36.5662,'Asia/Riyadh','uqu'],
  ['أبها',18.2164,42.5053,'Asia/Riyadh','uqu'],['خميس مشيط',18.3000,42.7333,'Asia/Riyadh','uqu'],['جازان',16.8892,42.5511,'Asia/Riyadh','uqu'],
  ['نجران',17.5656,44.2289,'Asia/Riyadh','uqu'],['الباحة',20.0129,41.4677,'Asia/Riyadh','uqu'],['ينبع',24.0895,38.0618,'Asia/Riyadh','uqu'],
  ['الجبيل',27.0046,49.6460,'Asia/Riyadh','uqu'],['حفر الباطن',28.4328,45.9708,'Asia/Riyadh','uqu'],['سكاكا',29.9697,40.2064,'Asia/Riyadh','uqu'],
  ['عرعر',30.9753,41.0381,'Asia/Riyadh','uqu'],['العلا',26.6085,37.9232,'Asia/Riyadh','uqu'],['الخرج',24.1556,47.3120,'Asia/Riyadh','uqu'],
  ['الكويت',29.3759,47.9774,'Asia/Kuwait','kuwait'],['الدوحة',25.2854,51.5310,'Asia/Qatar','qatar'],['المنامة',26.2285,50.5860,'Asia/Bahrain','uqu'],
  ['دبي',25.2048,55.2708,'Asia/Dubai','gulf'],['أبوظبي',24.4539,54.3773,'Asia/Dubai','gulf'],['مسقط',23.5880,58.3829,'Asia/Muscat','mwl'],
  ['صنعاء',15.3694,44.1910,'Asia/Aden','uqu'],['عمّان',31.9539,35.9106,'Asia/Amman','mwl'],['القدس',31.7683,35.2137,'Asia/Hebron','egypt'],
  ['بيروت',33.8938,35.5018,'Asia/Beirut','egypt'],['دمشق',33.5138,36.2765,'Asia/Damascus','egypt'],['بغداد',33.3152,44.3661,'Asia/Baghdad','mwl'],
  ['القاهرة',30.0444,31.2357,'Africa/Cairo','egypt'],['الخرطوم',15.5007,32.5599,'Africa/Khartoum','egypt'],['طرابلس',32.8872,13.1913,'Africa/Tripoli','egypt'],
  ['إسطنبول',41.0082,28.9784,'Europe/Istanbul','mwl']
].map(function (c) { return { n: c[0], lat: c[1], lng: c[2], tz: c[3], m: c[4] }; });

/* pk: حزم أندرويد، kw: كلمة بحث بديلة، lg: معرّف التطبيق في webOS */
var APPS = [
  { id: 'youtube', n: 'YouTube', c: 'linear-gradient(135deg,#ff2a2a,#a90f1b)', i: 'play', u: 'https://www.youtube.com/tv', pk: 'com.google.android.youtube.tv,com.google.android.youtube', kw: 'youtube', lg: 'youtube.leanback.v4' },
  { id: 'shahid', n: 'شاهد', c: 'linear-gradient(135deg,#25b58a,#0c6b50)', t: 'شاهد', u: 'https://shahid.mbc.net', pk: '', kw: 'shahid' },
  { id: 'netflix', n: 'Netflix', c: '#070707', t: 'N', tc: '#e50914', u: 'https://www.netflix.com', pk: 'com.netflix.ninja,com.netflix.mediaclient', kw: 'netflix', lg: 'netflix' },
  { id: 'live', n: 'القنوات', c: 'linear-gradient(135deg,#3b62e0,#22389b)', i: 'tv', u: 'https://www.aloula.sa/live', pk: 'com.google.android.tv', kw: 'live channels', lg: 'com.webos.app.livetv' },
  { id: 'photos', n: 'صور العائلة', c: 'linear-gradient(135deg,#8257f5,#4b2ba8)', i: 'image', go: 'photos' },
  { id: 'web', n: 'المتصفح', c: 'linear-gradient(135deg,#3a95e6,#1a5596)', i: 'globe', u: 'https://www.google.com', pk: '', kw: 'browser', lg: 'com.webos.app.browser' },
  { id: 'prime', n: 'Prime Video', c: 'linear-gradient(135deg,#1a98ff,#0b4a8f)', t: 'prime', u: 'https://www.primevideo.com', pk: 'com.amazon.amazonvideo.livingroom', kw: 'prime video', lg: 'amazon' },
  { id: 'disney', n: 'Disney+', c: 'linear-gradient(135deg,#17307a,#0a1440)', t: 'Disney+', u: 'https://www.disneyplus.com', pk: 'com.disney.disneyplus', kw: 'disney' },
  { id: 'spotify', n: 'Spotify', c: 'linear-gradient(135deg,#1ed760,#0f7a37)', t: 'Spotify', u: 'https://open.spotify.com', pk: 'com.spotify.tv.android', kw: 'spotify' },
  { id: 'twitch', n: 'Twitch', c: 'linear-gradient(135deg,#9a5cff,#5a22b8)', t: 'Twitch', u: 'https://www.twitch.tv', pk: 'tv.twitch.android.app', kw: 'twitch' },
  { id: 'quran', n: 'القرآن الكريم', c: 'linear-gradient(135deg,#1b7a5c,#0a3b2d)', i: 'book', u: 'https://quran.com/ar', pk: '', kw: 'quran' },
  { id: 'makkah', n: 'بث الحرم المكي', c: 'linear-gradient(135deg,#a37b32,#523a10)', i: 'mosque', u: 'https://www.youtube.com/@SaudiQuranTv/live', live: 'SaudiQuranTv' },
  { id: 'madinah', n: 'بث الحرم النبوي', c: 'linear-gradient(135deg,#2f8f6b,#0c4231)', i: 'mosque', u: 'https://www.youtube.com/@SaudiSunnahTv/live', live: 'SaudiSunnahTv' }
];

var AZKAR = (function () {
  var kursi = 'اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ ۗ مَنْ ذَا الَّذِي يَشْفَعُ عِنْدَهُ إِلَّا بِإِذْنِهِ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَيْءٍ مِنْ عِلْمِهِ إِلَّا بِمَا شَاءَ ۚ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ ۖ وَلَا يَئُودُهُ حِفْظُهُمَا ۚ وَهُوَ الْعَلِيُّ الْعَظِيمُ';
  var common = [
    [kursi, 1],
    ['قُلْ هُوَ اللَّهُ أَحَدٌ ۝ اللَّهُ الصَّمَدُ ۝ لَمْ يَلِدْ وَلَمْ يُولَدْ ۝ وَلَمْ يَكُنْ لَهُ كُفُوًا أَحَدٌ', 3],
    ['قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ ۝ مِنْ شَرِّ مَا خَلَقَ ۝ وَمِنْ شَرِّ غَاسِقٍ إِذَا وَقَبَ ۝ وَمِنْ شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ ۝ وَمِنْ شَرِّ حَاسِدٍ إِذَا حَسَدَ', 3],
    ['قُلْ أَعُوذُ بِرَبِّ النَّاسِ ۝ مَلِكِ النَّاسِ ۝ إِلَٰهِ النَّاسِ ۝ مِنْ شَرِّ الْوَسْوَاسِ الْخَنَّاسِ ۝ الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ ۝ مِنَ الْجِنَّةِ وَالنَّاسِ', 3]
  ];
  var tail = [
    ['اللهم أنت ربي لا إله إلا أنت، خلقتني وأنا عبدك، وأنا على عهدك ووعدك ما استطعت، أعوذ بك من شر ما صنعت، أبوء لك بنعمتك عليّ، وأبوء بذنبي، فاغفر لي فإنه لا يغفر الذنوب إلا أنت', 1],
    ['بسم الله الذي لا يضر مع اسمه شيء في الأرض ولا في السماء وهو السميع العليم', 3],
    ['رضيت بالله ربًّا، وبالإسلام دينًا، وبمحمد ﷺ نبيًّا', 3],
    ['اللهم عافني في بدني، اللهم عافني في سمعي، اللهم عافني في بصري، لا إله إلا أنت', 3],
    ['حسبي الله لا إله إلا هو، عليه توكلت وهو رب العرش العظيم', 7]
  ];
  var hundred = [['سبحان الله وبحمده', 100]];
  return {
    morning: [
      ['أصبحنا وأصبح الملك لله، والحمد لله، لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير', 1],
      ['اللهم بك أصبحنا، وبك أمسينا، وبك نحيا، وبك نموت، وإليك النشور', 1]
    ].concat(common, tail, [['سبحان الله وبحمده، عدد خلقه، ورضا نفسه، وزنة عرشه، ومداد كلماته', 3]], hundred),
    evening: [
      ['أمسينا وأمسى الملك لله، والحمد لله، لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير', 1],
      ['اللهم بك أمسينا، وبك أصبحنا، وبك نحيا، وبك نموت، وإليك المصير', 1]
    ].concat(common, tail, [['أعوذ بكلمات الله التامات من شر ما خلق', 3]], hundred)
  };
})();

/* h: شهر/يوم هجري، g: شهر/يوم ميلادي */
var EVENTS = [
  { n: 'رمضان', h: [9, 1] }, { n: 'عيد الفطر', h: [10, 1] }, { n: 'يوم عرفة', h: [12, 9] }, { n: 'عيد الأضحى', h: [12, 10] },
  { n: 'السنة الهجرية', h: [1, 1] }, { n: 'عاشوراء', h: [1, 10] }, { n: 'يوم التأسيس', g: [2, 22], sa: 1 }, { n: 'اليوم الوطني', g: [9, 23], sa: 1 }
];

var ICONS = {
  play: '<path d="M7 4l13 8-13 8z" fill="currentColor" stroke="none"/>',
  tv: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 2l4 5 4-5"/>',
  image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="M21 15l-5-5L5 21"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 4 6 4 9s-1 6-4 9c-3-3-4-6-4-9s1-6 4-9z"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  book: '<path d="M12 6c-2-2-5-2-9-2v14c4 0 7 0 9 2 2-2 5-2 9-2V4c-4 0-7 0-9 2zM12 6v14"/>',
  mosque: '<path d="M3 21h18M5 21V11M19 21V11M3.5 11h3M17.500 11h3M5 11V6M19 11V6M7 21v-8c0-4 5-5 5-9 0 4 5 5 5 9v8M10 21v-3a2 2 0 014 0v3"/>',
  moon: '<path d="M21 13A9 9 0 1111 3a7 7 0 0010 10z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.500 1.500M17.500 17.500L19 19M5 19l1.500-1.500M17.500 6.500L19 5"/>',
  cloud: '<path d="M7 19a5 5 0 01-.5-10A6 6 0 0118 10a4.500 4.500 0 010 9z"/>',
  rain: '<path d="M7 15a4.500 4.500 0 010-9 6 6 0 0111 1 4 4 0 010 8M8 18l-1 3M13 18l-1 3M18 18l-1 3"/>',
  fog: '<path d="M4 8h16M6 12h14M4 16h12M9 20h10"/>',
  bolt: '<path d="M13 2L5 14h6l-1 8 9-13h-6z"/>',
  wifi: '<path d="M2 9c6-5 14-5 20 0M5 13c4-3.500 10-3.500 14 0M8.500 16.500c2-1.800 5-1.800 7 0"/><circle cx="12" cy="20" r="1" fill="currentColor"/>',
  off: '<path d="M2 9c6-5 14-5 20 0M8.500 16.500c2-1.800 5-1.800 7 0M3 3l18 18"/>',
  gear: '<circle cx="12" cy="12" r="3.200"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.900 4.900L7 7M17 17l2.100 2.100M4.900 19.100L7 17M17 7l2.100-2.100"/><circle cx="12" cy="12" r="7"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 2v5M16 2v5"/>',
  msg: '<path d="M4 4h16a1 1 0 011 1v11a1 1 0 01-1 1H9l-5 4V5a1 1 0 010-1z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>'
};
function icon(n) { return '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + (ICONS[n] || '') + '</svg>'; }
