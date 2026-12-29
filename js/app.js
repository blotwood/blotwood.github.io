/* Blotwood wiki. Sayfa adresleri # ile çalışır, sunucu gerekmez. */
(function () {
'use strict';
var D = window.VERI, Y = window.YAZI, U = Y.ui, S = Y.sayfa, K = Y.kucuk;
var dil = 'tr', L = 0;
var $ = function (q, k) { return (k || document).querySelector(q); };
try { dil = localStorage.getItem('blotwood-dil') || ''; } catch (e) { dil = ''; }
if (dil !== 'tr' && dil !== 'en') dil = /^tr/i.test(navigator.language || '') ? 'tr' : 'en';
L = dil === 'tr' ? 0 : 1;

function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function d(p) { return p == null ? '' : Array.isArray(p) ? p[L] : p; }
function T(p) { return esc(d(p)); }
function buyuk(s) { return s.charAt(0).toLocaleUpperCase(dil) + s.slice(1); }
function duz(s) { return s.toLocaleLowerCase('tr').replace(/[ıİ]/g, 'i').replace(/ş/g, 's').replace(/ğ/g, 'g').replace(/ç/g, 'c').replace(/ö/g, 'o').replace(/ü/g, 'u').replace(/[’']/g, ''); }
function say(n) { return Number(n).toLocaleString(dil, { maximumFractionDigits: 1 }); }

/* ---- resimler ---- */
function tabaka(url, sutun, no, b) {
  return '<span class="sp" aria-hidden="true" style="' + (b ? '--s:' + b + 'px;' : '') + '--c:' + sutun + ';--x:' + no % sutun + ';--y:' + Math.floor(no / sutun) + ';background-image:url(img/' + url + '.webp)"></span>';
}
function figur(ad, b) { var n = D.fig[ad]; return n == null ? '<span class="sp" style="--s:' + b + 'px"></span>' : tabaka('fig-' + Math.floor(n / 35), 7, n % 35, b); }
var SAYFA = 132;
function im(ref, b) {
  if (ref in D.spr) { var n = D.spr[ref]; return tabaka('sheet-' + Math.floor(n / SAYFA), 12, n % SAYFA, b); }
  if (ref in D.ico) return tabaka('icons', 12, D.ico[ref], b).replace('"sp"', '"sp ik"');
  if (/^[ck]:/.test(ref)) return figur(ref.replace(':', '-'), b);
  return '<span class="sp" style="--s:' + b + 'px"></span>';
}
function canliResim(id) {
  return id === 'yanki' ? '<span class="golge">' + figur('k-ash') + '</span>' : figur('c-' + id);
}

/* oyundan çekilmiş hareketli resim; efektler yokken ya da yüklenene kadar duran resmi görünür */
function hrk(ad) { return window.HAREKET && HAREKET.c[ad]; }
function kukla(ad, ek) { return '<span class="kukla' + (ek ? ' ' + ek : '') + '" data-h="' + ad + '">' + (ad === 'c-yanki' ? canliResim('yanki') : figur(ad)) + '<canvas aria-hidden="true"></canvas></span>'; }
var kuklalar = [];
function kuklaKur(e, o) {
  var q = hrk(e.dataset.h); if (!q || e.dataset.var) return null; e.dataset.var = 1; o = o || {};
  o.hazir = function () { e.classList.add('oldu'); }; var k = VFX.kukla(e.querySelector('canvas'), q, o); kuklalar.push(k); return k;
}
/* ---- küçük parçalar ---- */
function cip(id, n, ek) {
  var q = D.items[id]; if (!q) return '';
  return '<a class="cip" href="#item-' + id + '">' + im('i:' + id, 38) + '<span>' + (n != null ? '<b>' + n + '</b> ' : '') + T(q.n) + (ek ? ' <small>' + ek + '</small>' : '') + '</span></a>';
}
function ycip(id) { var q = D.builds[id]; return q ? '<a class="cip" href="#build-' + id + '">' + im('y:' + id, 38) + '<span>' + T(q.n) + '</span></a>' : ''; }
function rcip(id) { var q = D.research[id]; return q ? '<a class="cip" href="#research-' + id + '">' + im(q.s, 38) + '<span>' + T(q.n) + '</span></a>' : ''; }
function malz(m) { return '<div class="cips">' + Object.keys(m).map(function (k) { return cip(k, m[k]); }).join('') + '</div>'; }
function cips(l) { return '<div class="cips">' + l.join('') + '</div>'; }
function madde(l) { return '<ul class="madde">' + l.map(function (x) { return '<li>' + T(x) + '</li>'; }).join('') + '</ul>'; }
function bol(b, ic) { return ic ? '<section><h2>' + b + '</h2>' + ic + '</section>' : ''; }
function istasyon(s) {
  if (!s) return T(U.elde);
  var a = D.stations[s], h = s === 'ates' ? 'kamp' : s;
  return T(U.yaninda) + ': ' + (D.builds[h] ? '<a href="#build-' + h + '">' + T(a) + '</a>' : T(a));
}
function goz(h, r, ad, alt, can) { return '<li><a class="goz"' + (can ? ' data-can="' + can + '"' : '') + ' href="#' + h + '">' + r + '<span class="ad">' + ad + '</span>' + (alt ? '<small>' + alt + '</small>' : '') + '</a></li>'; }
function igoz(id) { return goz('item-' + id, im('i:' + id, 84), T(D.items[id].n)); }
function ygoz(id) { return goz('build-' + id, im('y:' + id, 100), T(D.builds[id].n)); }
function cgoz(id) { return goz('creature-' + id, kukla('c-' + id), T(D.creatures[id].n), '', 1); }
function odul(o, kalp) { return cips(o.map(function (a) { return cip(a[0], a[1]); }).concat(kalp ? ['<span class="cip">' + T(U.kalp) + '</span>'] : [])); }

/* sayfa başlarında duran canlı ya da eşya */
var SANAT = { guide: 'k-otaci', world: 'c-kartal', items: 'i:fener', builds: 'y:kulube', creatures: 'c-boynuzlu', people: 'k-wren', research: 'k-pip', quests: 'k-ash', sides: 'k-rowan', achievements: 'k-luna', character: 'k-bruno', effects: 'k-juniper', farming: 'c-koyun', seasons: 'c-kardevi', homestead: 'y:cadir', village: 'k-ciftci', temples: 'c-aynaci', mine: 'c-kazmabasi', ship: 'c-hayaletkaptan', games: 'k-hanci', endings: 'c-ilkbekci', online: 'k-bruno', mods: 'c-kopek', modes: 'k-freya' };
var SAYFATEMA = { builds: 'sehir', research: 'maden', quests: 'kizil', world: 'ada', effects: 'orman', mods: 'kamp', sides: 'kanyon', seasons: 'dag', farming: 'orman', village: 'orman', homestead: 'kamp', mine: 'maden', ship: 'ada', temples: 'kuyu', endings: 'kuyu', guide: 'kamp', people: 'kamp', creatures: 'kizil', online: 'kamp', character: 'kamp', games: 'kamp', privacy: 'ada', terms: 'sehir', credits: 'maden', contact: 'kamp' };
function bas(ad, soz, iz, sanat) {
  return '<div class="bas' + (sanat ? ' sanatli' : '') + '"><div class="bas-y">' + (iz ? '<p class="iz">' + iz.map(function (q) { return '<a href="#' + q[0] + '">' + T(q[1]) + '</a>'; }).join(' / ') + '</p>' : '') +
    '<h1 tabindex="-1">' + T(ad) + '</h1>' + (soz && d(soz) ? '<p class="soz">' + T(soz) + '</p>' : '') + '</div>' +
    (sanat ? '<div class="sanat" aria-hidden="true">' + (/^[ck]-/.test(sanat) ? kukla(sanat, 'oto') : im(sanat, 150)) + '</div>' : '') + '<div class="serit-o" aria-hidden="true"><i></i><i></i></div></div>';
}
function sayfa(k, ic, iz) { return { ad: S[k], h: bas(S[k], Y.giris[k], iz, SANAT[k]) + '<div class="gov">' + ic + '</div>' }; }
function satir(sim, ad, ic) { return '<li>' + (sim ? im(sim, 56) : '') + '<h3>' + ad + '</h3>' + ic + '</li>'; }
function kisayol(k) { return '<li><a href="#' + k + '">' + im(SIMGE[k], 50) + '<span>' + T(S[k]) + '</span></a></li>'; }
function p(x) { return x && d(x) ? '<p>' + T(x) + '</p>' : ''; }

/* ---- ters listeler ---- */
var yapan = {}, kullanan = {}, kuran = {}, dusuren = {};
D.recipes.forEach(function (r) {
  (yapan[r[0]] = yapan[r[0]] || []).push(r);
  Object.keys(r[2]).forEach(function (m) { var l = kullanan[m] = kullanan[m] || []; if (l.indexOf(r[0]) < 0) l.push(r[0]); });
});
Object.keys(D.builds).forEach(function (b) { Object.keys(D.builds[b].m).forEach(function (m) { (kuran[m] = kuran[m] || []).push(b); }); });
Object.keys(D.creatures).forEach(function (c) { D.creatures[c].r.forEach(function (r) { (dusuren[r[0]] = dusuren[r[0]] || []).push(c); }); });

/* ---- sayfalar ---- */
var P = {};

P.home = function () {
  var a = Y.anasayfa, adet = function (n) { return '<small>' + say(n) + '</small>'; };
  var n = { items: Object.keys(D.items).length, builds: Object.keys(D.builds).length, creatures: Object.keys(D.creatures).length, people: D.heroes.length + D.people.length };
  function raf(k, s, ic, ek) { return '<li class="' + s + '"><a class="raf" href="#' + k + '">' + ic + '<span class="raf-y"><b>' + T(S[k]) + '</b>' + (ek || '') + '</span></a></li>'; }
  var kucuk = ['research', 'quests', 'farming', 'seasons', 'homestead', 'mine', 'temples', 'ship', 'village', 'character', 'achievements', 'online'];
  var gece = ['lekecik', 'paltolu', 'kok', 'hirsiz', 'boynuzlu', 'degirmenci'];
  var h = '<section class="kah"><picture aria-hidden="true"><source media="(max-width:760px)" srcset="img/hero-m.webp"><img class="kah-r" src="img/hero.webp" alt=""></picture><canvas id="s-kizil" data-pay=".8" aria-hidden="true"></canvas><div class="kah-g"></div><div class="kah-ic"><h1 tabindex="-1"><img src="img/logo.webp" width="900" height="232" alt="Blotwood Wiki"></h1><p class="soz">' + T(Y.giris.home) + '</p>' + araKutu('a1') + '</div></section>' +
    '<section class="bolme raflik"><h2>' + T(a.neAriyorsun) + '</h2><ul class="raflar">' +
      raf('world', 'b1', '<img src="img/g-ada.webp" alt="">', '<small>' + T(a.dunyaAc) + '</small>') + raf('creatures', 'b2', kukla('c-boynuzlu', 'oto'), adet(n.creatures)) + raf('people', 'b3', kukla('k-wren', 'oto'), adet(n.people)) +
      raf('items', 'b4', '<span class="yigin">' + ['i:fener', 'i:tasbalta', 'i:havuc', 'i:mercek', 'i:sirtcantasi'].filter(function (x) { return x in D.spr; }).map(function (x) { return im(x, 92); }).join('') + '</span>', adet(n.items)) + raf('builds', 'b5', im('y:kulube', 180), adet(n.builds)) + raf('guide', 'b6', kukla('c-kopek', 'oto'), '<small>' + T(a.rehberAc) + '</small>') +
    '</ul><ul class="kucukler">' + kucuk.map(kisayol).join('') + '</ul></section>' +
    '<section class="kadro"><div class="kadro-s"></div><div class="kadro-y"><h2>' + T(a.kadro) + '</h2><div class="kadro-b" aria-live="polite"></div><ul class="kadro-l">' + D.heroes.map(function (q, i) { return '<li><button type="button" data-i="' + i + '" aria-pressed="false" aria-label="' + T(q[1]) + '" style="--v:' + RENK[q[0]] + '">' + figur('k-' + q[0], 84) + '</button></li>'; }).join('') + '</ul></div></section>' +
    '<section class="gece"><div class="gece-o" aria-hidden="true"></div><div class="gece-b"><h2>' + T(a.gece) + '</h2><p>' + T(a.geceAc) + '</p></div><ul>' + gece.map(function (c) { return '<li><a href="#creature-' + c + '"><span class="karan">' + kukla('c-' + c, 'oto') + '</span><b>' + T(D.creatures[c].n) + '</b><small>' + esc(d(D.creatures[c].z)) + '</small></a></li>'; }).join('') + '</ul><p class="gece-a"><a class="dugme" href="#creatures">' + T(a.hepsiniGor) + '</a></p></section>' +
    '<section class="gun"><canvas id="s-kamp" data-pay=".62" aria-hidden="true"></canvas><div class="gun-g"></div><div class="gun-ic"><h2>' + T(a.ilkGun) + '</h2><p>' + T(a.ilkGunAc) + '</p><ol class="adim">' + D.quests.slice(0, 6).map(function (q) { return '<li><div><h3>' + T(q[1]) + '</h3><p>' + T(q[2]) + '</p></div></li>'; }).join('') + '</ol><p><a class="dugme" href="#guide">' + T(a.rehbere) + '</a></p></div></section>' +
    '<section class="diyar"><div class="diyar-b"><h2>' + T(a.harita) + '</h2><p>' + T(a.haritaAc) + '</p><a class="dugme" href="#world">' + T(a.haritaya) + '</a></div><div class="kapilar">' + ['dag', 'ada', 'orman', 'kanyon', 'batak', 'sehir'].map(kapi).join('') + '</div></section>';
  return { ad: S.home, h: h, kur: anaKur };
};
function anaKur() {
  sahneAc($('#s-kizil'), 'kizil');
  /* kamp, ekrana yaklaşınca kurulur */
  var kc = $('#s-kamp'), g = new IntersectionObserver(function (l) { if (l[l.length - 1].isIntersecting) { g.disconnect(); sahneAc(kc, 'kamp'); } }, { rootMargin: '700px' }); g.observe(kc); temizlik.push(function () { g.disconnect(); });
  /* karakter sahnesi */
  var ks = $('.kadro-s'), kb = $('.kadro-b'), dg = [].slice.call(document.querySelectorAll('.kadro-l button')), k0 = null;
  function sec(i) {
    var q = D.heroes[i]; if (k0) k0.sil(); ks.innerHTML = sahnelik('k-' + q[0], 'kamp', RENK[q[0]]); k0 = kuklaKur($('.kukla', ks), { cevir: $('.cevir', ks) });
    $('.kadro').style.setProperty('--v', RENK[q[0]]);
    kb.innerHTML = '<h3>' + T(q[1]) + '</h3><p class="is">' + esc(buyuk(d(q[3]))) + '</p><p>' + T(q[5]) + '</p><p><a class="gec" href="#person-' + q[0] + '">' + (L ? 'More about ' + T(q[1]) : T(q[1]) + ' sayfası') + '</a></p>';
    dg.forEach(function (b, j) { b.setAttribute('aria-pressed', i === j); });
  }
  dg.forEach(function (b, i) { b.onclick = function () { sec(i); var r = b.getBoundingClientRect(); VFX.kivilcim(r.left + r.width / 2, r.top + r.height / 2, 14); }; }); sec(0);
  /* gece: fener yaklaşınca düşman görünür */
  var ge = $('.gece'), li = [].slice.call(ge.querySelectorAll('li')); if (!VFX.acik) { ge.classList.add('acik'); return; }
  var fx = .2, fy = .5, hx = .2, hy = .5, son = -9e9;
  ge.addEventListener('pointermove', function (e) { var r = ge.getBoundingClientRect(); hx = (e.clientX - r.left) / r.width; hy = (e.clientY - r.top) / r.height; son = performance.now(); }, { passive: true });
  li.forEach(function (l) { $('a', l).addEventListener('focus', function () { var r = ge.getBoundingClientRect(), q = l.getBoundingClientRect(); hx = (q.left + q.width / 2 - r.left) / r.width; hy = (q.top + q.height * .4 - r.top) / r.height; son = performance.now() + 6e4; }); });
  var isi = VFX.is(ge, 0, function (t, dt) {
    var r = ge.getBoundingClientRect(), n = performance.now(), dar = r.width < 760;
    if (n - son > 3500) { hx = .5 + (dar ? .3 : .42) * Math.sin(t * .55); hy = dar ? .5 + .3 * Math.sin(t * .31) : .55 + .08 * Math.sin(t * .8); }
    var u = 1 - Math.exp(-dt * 6); fx += (hx - fx) * u; fy += (hy - fy) * u; var px = fx * r.width, py = fy * r.height;
    ge.style.setProperty('--lx', px.toFixed(1) + 'px'); ge.style.setProperty('--ly', py.toFixed(1) + 'px');
    li.forEach(function (l) { var x = l.offsetLeft + l.offsetWidth / 2, y = l.offsetTop + l.offsetHeight * .4, m = Math.min(1, Math.max(0, 1.35 - Math.hypot(x - px, (y - py) * .8) / (dar ? 170 : 215))); l.style.setProperty('--i', m.toFixed(3)); });
  }); temizlik.push(function () { isi.sil(); });
}

/* Harita: oyundaki gibi. Uzaktan bölge adları, yakından işaretler ve yer adları görünür. Birim metre. */
var DX = -712, DZ = -704, DE = 1424, DB = 1408;
var IRI = [['dag', -20, -640], ['orman', 60, 60], ['kanyon', 492, -205], ['batak', 60, 655], ['sehir', 480, 655], ['ada', -480, -172]];
var ORTA = [['w_buz', -470, -560, 'dag'], ['w_yayla', 400, -560, 'kanyon'], ['w_lagun', -420, 440, 'batak']];
var KUTU = { orman: [-250, -250, 240, 260], batak: [-230, 300, 240, 670], kanyon: [270, -250, 690, 200], dag: [-250, -640, 230, -320], ada: [-690, -190, -330, 150], sehir: [240, 230, 700, 690] };
function yerAd(k) { return D.places.filter(function (q) { return q[0] === k; })[0][1]; }
function haritaKucuk() {
  return '<a class="harita" href="#world" aria-label="' + T(Y.anasayfa.haritaya) + '"><img src="img/map-s.webp" width="1000" height="989" alt="" loading="lazy">' +
    IRI.map(function (e) { return '<span style="left:' + (e[1] - DX) / DE * 100 + '%;top:' + (e[2] - DZ) / DB * 100 + '%">' + T(D.regions[e[0]].n) + '</span>'; }).join('') + '</a>';
}
function haritaIri(bolge) {
  var secim = '<div class="hbolge" role="group" aria-label="' + T(S.world) + '"><button type="button" data-b="" aria-pressed="' + !bolge + '">' + (L ? 'Whole world' : 'Bütün dünya') + '</button>' + IRI.map(function (e) { return '<button type="button" data-b="' + e[0] + '" aria-pressed="false">' + T(D.regions[e[0]].n) + '</button>'; }).join('') + '</div>';
  return '<div class="hkap' + (bolge ? ' dar' : '') + '" data-b="' + (bolge || '') + '">' + (bolge ? '' : secim) +
    '<div class="hrt" tabindex="0" role="application" aria-label="' + (L ? 'World map. Arrow keys move it, plus and minus zoom.' : 'Dünya haritası. Ok tuşları kaydırır, artı ve eksi yakınlaştırır.') + '">' +
    '<img class="hzemin" src="img/map-s.webp" alt="" draggable="false">' +
    IRI.map(function (e) { return '<button type="button" class="hiri" data-b="' + e[0] + '" data-x="' + e[1] + '" data-z="' + e[2] + '">' + T(D.regions[e[0]].n) + '</button>'; }).join('') +
    ORTA.map(function (e) { return '<span class="horta" data-x="' + e[1] + '" data-z="' + e[2] + '">' + T(yerAd(e[0])) + '</span>'; }).join('') +
    D.map.map(function (q, i) { return '<button type="button" class="hyer" data-i="' + i + '" aria-label="' + T(q[4]) + '">' + im(q[3], 34) + '<span>' + T(q[4]) + '</span></button>'; }).join('') +
    '<div class="hdug"><button type="button" data-h="yakin" aria-label="' + (L ? 'Zoom in' : 'Yakınlaş') + '">+</button><button type="button" data-h="uzak" aria-label="' + (L ? 'Zoom out' : 'Uzaklaş') + '">−</button><button type="button" data-h="tam" aria-label="' + (L ? 'Full screen' : 'Tam ekran') + '" aria-pressed="false"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="3" aria-hidden="true"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/></svg></button></div>' +
    '<div class="hkart" hidden></div></div></div>' +
    '<p class="hnot">' + (L ? 'Regions are always in the same place. The spots inside them move in every new game, so your own map may differ.' : 'Bölgelerin yeri hep aynı. İçlerindeki yerler her yeni oyunda değişir, bu yüzden senin haritan biraz farklı olabilir.') + '</p>';
}
function haritaKur() {
  var kap = $('.hkap'); if (!kap) return;
  var h = $('.hrt', kap), zemin = $('.hzemin', kap), kart = $('.hkart', kap), sabit = kap.dataset.b;
  var iri = [].slice.call(kap.querySelectorAll('.hiri,.horta')), yer = [].slice.call(kap.querySelectorAll('.hyer'));
  var w = 0, b = 0, s = 1, x = 0, z = 0, enaz = 1, ENCOK = 4.5, sec = 0, anim = 0, istek = 0, bigi = false, secili = -1;
  var olcu = yer.map(function () { return 0; });
  function esik() { return Math.min(2, Math.max(1.05, w / 520)); }
  function sinir() {
    s = Math.min(ENCOK, Math.max(enaz, s));
    var a = Math.max(0, DE / 2 - w / 2 / s), c = Math.max(0, DB / 2 - b / 2 / s);
    x = Math.min(DX + DE / 2 + a, Math.max(DX + DE / 2 - a, x)); z = Math.min(DZ + DB / 2 + c, Math.max(DZ + DB / 2 - c, z));
    if (w < 700 && b > DB * s) z -= Math.min((b - DB * s) / 2, 28) / s; /* telefonda düğmeler haritanın üstünde boş yerde durur */
  }
  function ex(q) { return (q - x) * s + w / 2; }
  function ez(q) { return (q - z) * s + b / 2; }
  function koy(e, px, pz) { e.style.transform = 'translate(' + px.toFixed(1) + 'px,' + pz.toFixed(1) + 'px) translate(-50%,-50%)'; }
  function ciz() {
    istek = 0; sinir();
    zemin.style.transform = 'translate(' + ex(DX) + 'px,' + ez(DZ) + 'px) scale(' + DE * s / 1000 + ',' + DB * s / 1000 + ')';
    if (!bigi && s * (window.devicePixelRatio || 1) > .85) { bigi = true; var y = new Image(); y.onload = function () { zemin.src = y.src; }; y.src = 'img/map.webp'; }
    var yakin = s >= esik(), g = Math.min(40, Math.max(22, 15 * s + 8)), dolu = [], yazi = [];
    iri.forEach(function (e) { var gor = !yakin; e.hidden = !gor; if (gor) koy(e, ex(+e.dataset.x), ez(+e.dataset.z)); });
    h.classList.toggle('yakin', yakin); h.style.setProperty('--g', g + 'px');
    yer.forEach(function (e, i) {
      var q = D.map[i], px = ex(q[1]), pz = ez(q[2]);
      var disari = px < -40 || pz < -40 || px > w + 40 || pz > b + 40;
      var gor = !disari && (yakin || q[0] === 'ev' || !sabit && s > enaz * 1.25);
      if (gor && i !== secili) gor = !dolu.some(function (d) { return Math.hypot(d[0] - px, d[1] - pz) < g * (yakin ? .72 : .95); });
      e.style.visibility = gor ? 'visible' : 'hidden'; if (!gor) { e.lastChild.style.visibility = 'hidden'; return; }
      koy(e, px, pz); dolu.push([px, pz]); yazi.push([e, i, px, pz]);
    });
    var kutu = [];
    yazi.sort(function (p, q) { return (q[1] === secili) - (p[1] === secili); }).forEach(function (q) {
      var ad = q[0].lastChild, gos = false;
      if (yakin || q[1] === secili) {
        var en = olcu[q[1]] = olcu[q[1]] || ad.offsetWidth;
        [1, -1].some(function (yon) {
          var ky = q[3] + yon * (g / 2 + 10), k = [q[2] - en / 2 - 3, ky - 11, q[2] + en / 2 + 3, ky + 11];
          if (kutu.some(function (o) { return k[0] < o[2] && k[2] > o[0] && k[1] < o[3] && k[3] > o[1]; }) || dolu.some(function (d) { return (d[0] !== q[2] || d[1] !== q[3]) && d[0] > k[0] - g * .3 && d[0] < k[2] + g * .3 && d[1] > k[1] - g * .3 && d[1] < k[3] + g * .3; })) return false;
          kutu.push(k); ad.className = yon < 0 ? 'ustte' : ''; return gos = true;
        });
      }
      ad.style.visibility = gos ? 'visible' : 'hidden';
    });
    if (!sabit) { clearTimeout(sec); sec = setTimeout(nerede, 140); }
    $('[data-h=yakin]', h).disabled = s >= ENCOK - .001; $('[data-h=uzak]', h).disabled = s <= enaz + .001;
  }
  /* üstteki bölge düğmesi, bakılan yeri gösterir */
  function nerede() {
    var n = '', en = 1e9;
    if (s > enaz * 1.25) Object.keys(KUTU).forEach(function (k) { var q = KUTU[k], u = Math.max(Math.abs(x - (q[0] + q[2]) / 2) / (q[2] - q[0]), Math.abs(z - (q[1] + q[3]) / 2) / (q[3] - q[1])); if (u < en) { en = u; n = k; } });
    kap.querySelectorAll('.hbolge button').forEach(function (e) {
      var se = e.dataset.b === n; if (se === (e.getAttribute('aria-pressed') === 'true')) return;
      e.setAttribute('aria-pressed', se); if (se) { var c = e.parentNode; c.scrollLeft = e.offsetLeft - c.offsetLeft - (c.clientWidth - e.offsetWidth) / 2; }
    });
  }
  function tazele() { if (!istek) istek = requestAnimationFrame(ciz); }
  function dur() { cancelAnimationFrame(anim); anim = 0; }
  function git2(x2, z2, s2, hizli) {
    dur(); s2 = Math.min(ENCOK, Math.max(enaz, s2));
    if (hizli || matchMedia('(prefers-reduced-motion:reduce)').matches) { x = x2; z = z2; s = s2; tazele(); return; }
    var x1 = x, z1 = z, s1 = s, t0 = performance.now();
    (function adim(t) {
      var k = Math.min(1, Math.max(0, (t - t0) / 380)), e = k * k * (3 - 2 * k);
      s = s1 * Math.pow(s2 / s1, e); var pay = Math.abs(s2 - s1) < .001 ? e : (1 / s1 - 1 / s) / (1 / s1 - 1 / s2);
      x = x1 + (x2 - x1) * pay; z = z1 + (z2 - z1) * pay; ciz();
      anim = k < 1 && h.isConnected ? requestAnimationFrame(adim) : 0;
    })(t0);
  }
  /* imlecin altındaki yer yerinde kalır */
  function yaklas(k, px, pz, yumusak) {
    var s2 = Math.min(ENCOK, Math.max(enaz, s * k)), wx = x + (px - w / 2) / s, wz = z + (pz - b / 2) / s;
    git2(wx - (px - w / 2) / s2, wz - (pz - b / 2) / s2, s2, !yumusak);
  }
  function bolgeye(n, hizli) {
    if (!n) git2(DX + DE / 2, DZ + DB / 2, enaz, hizli);
    else { var k = KUTU[n]; git2((k[0] + k[2]) / 2, (k[1] + k[3]) / 2, Math.max(Math.min(w / (k[2] - k[0]), b / (k[3] - k[1])), esik() + .02), hizli); }
  }
  function olc(ilk) {
    var w2 = h.clientWidth, b2 = h.clientHeight; if (!w2 || !b2) return;
    var uzaktaydi = s <= enaz + .001; w = w2; b = b2; enaz = Math.min(w / DE, b / DB);
    if (ilk) bolgeye(sabit, true); else { if (uzaktaydi) s = enaz; tazele(); }
  }
  function kartAc(i) {
    secili = i; if (i < 0) { kart.hidden = true; tazele(); return; }
    var q = D.map[i], kisi = D.people.filter(function (p) { return p[3][0] === q[4][0]; });
    kart.innerHTML = '<button type="button" class="kapa" aria-label="' + (L ? 'Close' : 'Kapat') + '">×</button><h3>' + T(q[4]) + '</h3><p>' + (q[0] === 'ev' ? '<a href="#homestead">' + T(S.homestead) + '</a>' : '<a href="#region-' + q[5] + '">' + T(D.regions[q[5]].n) + '</a>') + (q[0].slice(0, 2) === 't-' ? ', <a href="#temples">' + T(S.temples) + '</a>' : '') + '</p>' +
      (kisi.length ? cips(kisi.map(function (p) { return '<a class="cip" href="#person-' + p[0] + '">' + figur('k-' + p[0], 40) + '<span>' + T(p[1]) + '</span></a>'; })) : '');
    kart.hidden = false; tazele();
  }
  /* parmak ve fare */
  var P2 = {}, ara = 0, orta = null, yol = 0, bas0 = null, sonTik = 0, hiz = [0, 0], sonT = 0;
  function nokta(e) { var r = h.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
  h.addEventListener('pointerdown', function (e) {
    if (e.button || e.target.closest('.hdug,.hkart')) return;
    dur(); P2[e.pointerId] = nokta(e); var l = Object.keys(P2);
    if (l.length === 1) { yol = 0; bas0 = e.target.closest('.hyer,.hiri'); hiz = [0, 0]; }
    if (l.length === 2) { yol = 99; olcuP(); }
    try { h.setPointerCapture(e.pointerId); } catch (x) { /* eski tarayıcı */ }
  });
  function olcuP() { var l = Object.keys(P2).map(function (k) { return P2[k]; }); ara = Math.hypot(l[0][0] - l[1][0], l[0][1] - l[1][1]); orta = [(l[0][0] + l[1][0]) / 2, (l[0][1] + l[1][1]) / 2]; }
  h.addEventListener('pointermove', function (e) {
    var o = P2[e.pointerId]; if (!o) return; var n = nokta(e), dx = n[0] - o[0], dz = n[1] - o[1];
    if (Object.keys(P2).length === 1) {
      yol += Math.hypot(dx, dz); if (yol < 5) return;
      x -= dx / s; z -= dz / s; P2[e.pointerId] = n;
      var t = performance.now(), dt = Math.max(1, t - sonT); sonT = t; hiz = [hiz[0] * .6 + dx / dt * .4, hiz[1] * .6 + dz / dt * .4]; tazele();
    } else {
      P2[e.pointerId] = n; var a0 = ara, o0 = orta; olcuP();
      x -= (orta[0] - o0[0]) / s; z -= (orta[1] - o0[1]) / s; if (a0 > 5) yaklas(ara / a0, orta[0], orta[1]);
    }
  });
  function birak(e) {
    if (!P2[e.pointerId]) return; var n = P2[e.pointerId]; delete P2[e.pointerId];
    if (Object.keys(P2).length) { hiz = [0, 0]; return; }
    if (e.type === 'pointercancel') return;
    if (yol < 5) {
      if (bas0) { if (bas0.classList.contains('hiri')) bolgeye(bas0.dataset.b); else kartAc(+bas0.dataset.i); sonTik = 0; return; }
      var t = performance.now(); if (t - sonTik < 320) { yaklas(2, n[0], n[1], true); sonTik = 0; } else { sonTik = t; if (secili >= 0) kartAc(-1); }
    } else if (performance.now() - sonT < 60 && Math.hypot(hiz[0], hiz[1]) > .15 && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
      var t1 = performance.now(); (function kay(t) { var dt = Math.min(40, Math.max(0, t - t1)); t1 = t; x -= hiz[0] * dt / s; z -= hiz[1] * dt / s; var f = Math.pow(.994, dt); hiz[0] *= f; hiz[1] *= f; ciz(); anim = Math.hypot(hiz[0], hiz[1]) > .02 && h.isConnected ? requestAnimationFrame(kay) : 0; })(t1);
    }
  }
  h.addEventListener('pointerup', birak); h.addEventListener('pointercancel', birak);
  h.addEventListener('wheel', function (e) {
    if (e.target.closest('.hkart') || (sabit && !e.ctrlKey && !kap.classList.contains('tam'))) return;
    e.preventDefault(); var n = nokta(e); yaklas(Math.exp(-Math.max(-120, Math.min(120, e.deltaY * (e.deltaMode ? 30 : 1))) * .0022), n[0], n[1]);
  }, { passive: false });
  /* klavyeyle düğmeye basılınca da çalışsın: fareyle basış yukarıda işlendi, orada detail 1 olur */
  h.addEventListener('click', function (e) {
    var q = e.target.closest('[data-h]');
    if (q) {
      if (q.dataset.h === 'tam') tam(!kap.classList.contains('tam')); else yaklas(q.dataset.h === 'yakin' ? 1.7 : 1 / 1.7, w / 2, b / 2, true);
    } else if (e.target.closest('.kapa')) { kartAc(-1); h.focus({ preventScroll: true }); }
    else if (!e.detail) { q = e.target.closest('.hyer,.hiri'); if (q) { if (q.classList.contains('hiri')) { bolgeye(q.dataset.b); h.focus({ preventScroll: true }); } else kartAc(+q.dataset.i); } }
  });
  h.addEventListener('keydown', function (e) {
    var a = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (a) { e.preventDefault(); git2(x + a[0] * 90 / s, z + a[1] * 90 / s, s, true); }
    else if (e.key === '+' || e.key === '=') yaklas(1.5, w / 2, b / 2, true); else if (e.key === '-') yaklas(1 / 1.5, w / 2, b / 2, true);
    else if (e.key === 'Escape') { if (secili >= 0) kartAc(-1); else if (kap.classList.contains('tam')) tam(false); }
  });
  function tam(ac) {
    kap.classList.toggle('tam', ac); document.documentElement.classList.toggle('kilit', ac); $('[data-h=tam]', h).setAttribute('aria-pressed', ac);
  }
  kap.querySelectorAll('.hbolge button').forEach(function (e) { e.onclick = function () { kartAc(-1); bolgeye(e.dataset.b); }; });
  olc(true); if (window.ResizeObserver) new ResizeObserver(function () { if (h.isConnected) olc(); }).observe(h); else window.addEventListener('resize', function () { olc(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { olcu = yer.map(function () { return 0; }); tazele(); });
}
var BRES = { orman: 'g-orman', batak: 'g-batak', kanyon: 'g-kanyon', dag: 'g-dag', ada: 'g-ada', sehir: 'g-sehir', kuyu: 's-karanlik-kuyuya-akiyor', maden: 's-maden' };
function kapi(k) { var r = D.regions[k]; return '<a class="kapi" data-tema="' + k + '" href="#region-' + k + '"><img src="img/' + BRES[k] + '.webp" alt="" loading="lazy"><span class="kapi-y"><b>' + T(r.n) + '</b><span>' + T(r.a) + '</span></span></a>'; }
P.world = function () {
  var s = ['orman', 'batak', 'kanyon', 'dag', 'ada', 'sehir', 'kuyu', 'maden'];
  var o = sayfa('world', haritaIri() + '<ul class="bolgeler">' + s.map(function (k) {
    var r = D.regions[k]; return '<li>' + kapi(k) + '</li>';
  }).join('') + '</ul>'); o.kur = haritaKur; return o;
};
P.region = function (k) {
  var r = D.regions[k]; if (!r) return;
  var tur = k === 'maden' ? 'maden' : k, ds = Object.keys(D.creatures).filter(function (c) { return D.creatures[c].g === tur; });
  var kisi = D.people.filter(function (q) { return q[2] === k; }), yer = D.places.filter(function (q) { return q[2] === k; });
  var tap = D.temples.filter(function (q) { return q[0] === k; })[0];
  return { ad: r.n, tema: k, h: '<div class="manzara"><img src="img/' + BRES[k] + '.webp" alt=""><canvas class="hava" data-ad="' + k + '" aria-hidden="true"></canvas>' + bas(r.n, r.a, [['world', S.world]]) + '</div><div class="gov">' + (KUTU[k] ? haritaIri(k) : '') + (r.tip ? '<section><p class="sozler">' + T(r.tip) + '</p></section>' : '') +
    (k === 'maden' ? '<section><a class="dugme" href="#mine">' + T(S.mine) + '</a></section>' : '') +
    bol(T(U.yerler), yer.length ? '<ul class="yerler">' + yer.map(function (q) { return '<li>' + (L ? esc(q[1][1])  : esc(q[1][0])) + '</li>'; }).join('') + '</ul>' : '') +
    bol(T(U.dusmanlar), ds.length ? '<ul class="gozler">' + ds.map(cgoz).join('') + '</ul>' : '') +
    bol(T(U.insanlar), kisi.length ? '<ul class="gozler">' + kisi.map(kgoz).join('') + '</ul>' : '') +
    (tap ? bol(T(tap[1]), '<p>' + T(tap[3]) + '</p><p><a class="gec" href="#temples">' + T(S.temples) + '</a></p>') : '') + '</div>', kur: haritaKur };
};

/* listeler ve süzgeç */
function liste(k, gruplar, tek, sec) {
  var top = 0;
  var h = '<div class="suz" role="group" aria-label="' + T(S[k]) + '"><button type="button" data-g="" aria-pressed="' + !sec + '">' + T(U.hepsiF) + '</button>' + gruplar.map(function (g) { var x = g[2][0]; return '<button type="button" data-g="' + g[0] + '" aria-pressed="' + (sec === g[0]) + '">' + (k === 'items' ? im('i:' + x, 34) : k === 'builds' ? im('y:' + x, 34) : D.creatures[x] ? figur('c-' + x, 34) : im('i:' + x, 34)) + '<span>' + T(g[1]) + '</span></button>'; }).join('') + '</div>' +
    '<div class="suzara"><div class="ara"><label class="gizli" for="suzk">' + T(U.suz) + '</label><input id="suzk" type="search" autocomplete="off" placeholder="' + T(U.suz) + '"></div><output aria-live="polite"></output></div>' +
    gruplar.map(function (g) { top += g[2].length; return '<section class="grupb" data-g="' + g[0] + '"><h2>' + T(g[1]) + ' <small>' + g[2].length + '</small></h2><ul class="gozler">' + g[2].map(tek).join('') + '</ul></section>'; }).join('') +
    '<p class="bos" hidden>' + T(U.aramaYok) + '</p>';
  var o = sayfa(k, h); o.kur = suzKur; return o;
}
function suzKur() {
  var g = '', q = $('#suzk'), dg = document.querySelectorAll('.suz button'), gr = document.querySelectorAll('.grupb');
  function uygula() {
    var a = duz(q.value.trim()), n = 0;
    gr.forEach(function (s) {
      var v = 0, izin = !g || s.dataset.g === g;
      s.querySelectorAll('li').forEach(function (l) { var t = izin && (!a || duz(l.textContent).indexOf(a) >= 0); l.hidden = !t; if (t) v++; });
      s.hidden = !v; n += v;
    });
    $('output').textContent = n + ' ' + d(U.adet); $('.bos').hidden = n > 0;
  }
  dg.forEach(function (b) { b.onclick = function () { g = b.dataset.g; dg.forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); uygula(); }; });
  q.oninput = uygula; uygula();
}
P.items = function () {
  return liste('items', Object.keys(Y.tur).map(function (t) { return [t, Y.tur[t], Object.keys(D.items).filter(function (i) { return D.items[i].t === t; })]; }), igoz);
};
P.builds = function () {
  return liste('builds', D.bcat.map(function (b) { return [b[0], b[1], Object.keys(D.builds).filter(function (i) { return D.builds[i].c === b[0]; })]; }).filter(function (g) { return g[2].length; }), ygoz);
};
P.creatures = function () {
  var g = Object.keys(Y.grup).map(function (t) { return [t, Y.grup[t], Object.keys(D.creatures).filter(function (i) { return D.creatures[i].g === t; })]; });
  var bal = {}, boc = {};
  D.fish.forEach(function (f) { bal[f[0]] = 1; }); D.bugs.forEach(function (f) { boc[f[0]] = 1; });
  g.push(['balik', U.baliklar, Object.keys(bal)], ['bocek', U.bocekler, Object.keys(boc)]);
  return liste('creatures', g, function (i) { return D.creatures[i] ? cgoz(i) : igoz(i); });
};
/* büyük duran eşya: dönen ışınlar, altında kor */
function sunak(r) { return '<div class="sunak" aria-hidden="true"><i class="isin"></i><i class="hale"></i><span class="yuzer">' + r + '</span><i class="taban"></i></div>'; }
/* tarif: malzemeler, artı, ok, çıkan şey */
function terkip(m, son, n) {
  return '<div class="terkip"><ul>' + Object.keys(m).map(function (k) { var q = D.items[k]; return q ? '<li><a href="#item-' + k + '"><span class="gz">' + im('i:' + k, 64) + '<b>' + m[k] + '</b></span>' + T(q.n) + '</a></li>' : ''; }).join('') + '</ul><svg class="ok" viewBox="0 0 90 40" aria-hidden="true"><path d="M3 21c18-5 38 3 66-1l-13-12c12 4 20 7 31 12-10 6-19 10-29 15l10-13"/></svg><span class="gz son" aria-hidden="true">' + son + (n > 1 ? '<b>' + n + '</b>' : '') + '</span></div>';
}
/* canlının durduğu sahne: ay, orman, yer; tutup çevrilir */
var GRUPTEMA = { hayvan: 'orman', gemi: 'ada', dev: 'kizil', orman: 'kizil' };
function sahnelik(ad, tema, renk) {
  var c = hrk(ad); return '<div class="sahnelik" data-tema="' + tema + '" style="--ayak:' + (c ? ((c[3] + c[5]) / 400).toFixed(3) : .86) + (renk ? ';--v:' + renk : '') + '"><i class="ay"></i><i class="agac a1"></i><i class="agac a2"></i><i class="yer"></i><i class="yergolge"></i>' + kukla(ad, 'iri') +
    (c ? '<button type="button" class="cevir" aria-label="' + (L ? 'Turn it around. Drag or use the arrow keys.' : 'Çevir. Sürükle ya da ok tuşlarına bas.') + '"><span>' + (L ? 'Drag to turn' : 'Tut, çevir') + '</span></button>' : '') + '</div>';
}
var ENCAN = 0, ENVUR = 0; Object.keys(D.creatures).forEach(function (k) { ENCAN = Math.max(ENCAN, D.creatures[k].h || 0); ENVUR = Math.max(ENVUR, D.creatures[k].a || 0); });
function cubuk(ad, n, en, s) { return '<div class="cubuk ' + s + '"><span>' + ad + '</span><b>' + say(n) + '</b><i><i style="--u:' + Math.max(4, Math.sqrt(n / en) * 100).toFixed(1) + '%"></i></i></div>'; }
P.item = function (id) {
  var q = D.items[id]; if (!q) return;
  var t = yapan[id], b = D.fish.filter(function (f) { return f[0] === id; })[0], bo = D.bugs.filter(function (f) { return f[0] === id; })[0];
  var ku = (kullanan[id] || []), kr = kuran[id] || [], ds = dusuren[id] || [];
  var kn = '<dl class="kunye"><dt>' + (L ? 'Kind' : 'Türü') + '</dt><dd>' + T(Y.tur[q.t]) + '</dd>' + (Math.round(q.v) > 0 ? '<dt>' + T(U.deger) + '</dt><dd>' + say(Math.round(q.v)) + ' ' + T(U.sikke) + '</dd>' : '') + (q.b ? '<dt>' + T(U.ilk) + '</dt><dd>+' + q.b + ' ' + T(U.bilgi) + '</dd>' : '') + '</dl>';
  return { ad: q.n, h: '<div class="gov ayrinti detay">' + sunak(im('i:' + id, 160)) + '<div class="bilgi">' + bas(q.n, null, [['items', S.items]]) + '' + kn +
    bol(T(U.ozellik), q.o.length ? madde(q.o) : '') +
    bol(T(U.kaynak), '<p>' + T(q.k) + '</p>' + (b ? '<p>' + T(b[1]) + '</p>' : '') + (bo ? '<p>' + T(bo[1]) + '</p>' : '')) +
    bol(T(U.tarif), t ? '<div class="tarifs">' + t.map(function (r) { return '<div><p class="yer">' + (r[1] > 1 ? r[1] + ' ' + (L ? 'per craft' : 'tane çıkar') + '. ' : '') + istasyon(r[3]) + '</p>' + terkip(r[2], im('i:' + id, 76), r[1]) + '</div>'; }).join('') + '</div>' : '') +
    bol(T(U.acan), q.l.length ? cips(q.l.map(rcip)) : '') +
    bol(T(U.dusuren), ds.length ? cips(ds.map(function (c) { return '<a class="cip" href="#creature-' + c + '">' + (c === 'yanki' ? '<span class="golge">' + figur('k-ash', 40) + '</span>' : figur('c-' + c, 40)) + '<span>' + T(D.creatures[c].n) + '</span></a>'; })) : '') +
    bol(T(U.kullan), ku.length ? cips(ku.map(function (i) { return cip(i); })) : '') + bol(T(U.kurar), kr.length ? cips(kr.map(ycip)) : '') + '</div></div>' };
};
P.build = function (id) {
  var q = D.builds[id]; if (!q) return;
  var yb = {}; D.recipes.forEach(function (r) { if (r[3] === id || (r[3] === 'ates' && id === 'kamp')) yb[r[0]] = 1; });
  var ct = D.bcat.filter(function (b) { return b[0] === q.c; })[0];
  return { ad: q.n, h: '<div class="gov ayrinti detay">' + sunak(im('y:' + id, 160)) + '<div class="bilgi">' + bas(q.n, q.d, [['builds', S.builds]]) + '<dl class="kunye">' + (ct ? '<dt>' + (L ? 'Section' : 'Bölümü') + '</dt><dd>' + T(ct[1]) + '</dd>' : '') + (q.h ? '<dt>' + T(U.dayanir) + '</dt><dd>' + say(q.h) + '</dd>' : '') + '</dl>' +
    bol(T(U.malzeme), (q.s && D.stations[q.s] ? '<p class="yer">' + istasyon(q.s) + '</p>' : '') + terkip(q.m, im('y:' + id, 76), 1)) + bol(T(U.acan), q.l.length ? cips(q.l.map(rcip)) : '') +
    bol(L ? 'Made beside it' : 'Yanında yapılanlar', Object.keys(yb).length ? cips(Object.keys(yb).map(function (i) { return cip(i); })) : '') + '</div></div>' };
};
P.creature = function (id) {
  var q = D.creatures[id]; if (!q) return;
  var besi = D.livestock.filter(function (x) { return x[0] === id; })[0], evc = D.pets.filter(function (x) { return x[0] === id; })[0];
  var tm = GRUPTEMA[q.g] || q.g;
  return { ad: q.n, tema: tm, h: '<div class="gov ayrinti detay genisr">' + sahnelik('c-' + id, tm) + '<div class="bilgi">' + bas(q.n, null, [['creatures', S.creatures]]) + '<p class="sozler">' + T(q.x) + '</p>' +
    (q.h || q.a ? '<div class="cubuklar">' + (q.h ? cubuk(T(U.can), q.h, ENCAN, 'can') : '') + (q.a ? cubuk(T(U.vurus), q.a, ENVUR, 'vur') : '') + '</div>' : '') +
    '<dl class="kunye"><dt>' + T(U.nerede) + '</dt><dd>' + T(q.w) + '</dd>' + (q.z ? '<dt>' + T(U.zayif) + '</dt><dd class="zayif">' + esc(buyuk(d(q.z).replace(/^[^:]*:\s*/, '').replace(/\.$/, ''))) + '</dd>' : '') + '</dl>' +
    bol(T(U.birakir), q.r.length ? cips(q.r.map(function (r) { var o = Math.round(r[3] * 100); return cip(r[0], r[1] === r[2] ? r[1] : r[1] + '-' + r[2], o >= 100 ? T(U.her) : (L ? o + '%' : '%' + o)); })) : '') +
    (besi ? bol(T(K.besi), '<p>' + T(besi[1]) + '</p><p>' + T(K.sever) + ':</p>' + cips(besi[4].map(function (i) { return cip(i); }))) : '') +
    (evc ? bol(T(K.evcil), '<p>' + T(evc[1]) + '</p><p>' + T(K.sever) + ':</p>' + cips(evc[3].map(function (i) { return cip(i); }))) : '') + '</div></div>' };
};
var RENK = { ash: '#e0402f', wren: '#4a8fe0', bruno: '#f08a35', juniper: '#6fae4a', pip: '#f0c63f', freya: '#d8436f', rowan: '#3fb9b4', luna: '#9a6fe0' };
function kgoz(q) { return goz('person-' + q[0], kukla('k-' + q[0]), T(q[1]), '', 1); }
P.people = function () {
  return sayfa('people', bol(T(K.oynanan), '<ul class="gozler">' + D.heroes.map(function (q) { return goz('person-' + q[0], kukla('k-' + q[0]), T(q[1]), T(q[3]), 1); }).join('') + '</ul>') +
    bol(T(K.koylu), '<ul class="gozler">' + D.people.map(kgoz).join('') + '</ul>'));
};
P.person = function (id) {
  var h = D.heroes.filter(function (q) { return q[0] === id; })[0], q = D.people.filter(function (x) { return x[0] === id; })[0], ic, ad;
  if (h) {
    var es = D.heroes.filter(function (x) { return x[0] === h[2]; })[0]; ad = h[1];
    ic = '<p class="sozler">' + T(h[5]) + '</p><dl class="kunye"><dt>' + (L ? 'Trade' : 'Mesleği') + '</dt><dd>' + esc(buyuk(d(h[3]))) + '</dd><dt>' + T(K.tanin) + '</dt><dd>' + esc(buyuk(d(h[4]))) + '</dd>' + (es ? '<dt>' + T(K.es) + '</dt><dd><a href="#person-' + es[0] + '">' + T(es[1]) + '</a></dd>' : '') + '</dl>';
  } else if (q) {
    ad = q[1]; ic = '<dl class="kunye"><dt>' + T(U.bolum) + '</dt><dd><a href="#region-' + q[2] + '">' + T(D.regions[q[2]].n) + '</a></dd><dt>' + T(U.nerede) + '</dt><dd>' + T(q[3]) + '</dd></dl>' + (q[4] ? bol(T(K.ilk), '<p class="sozler">“' + T(q[4]) + '”</p>') : '');
  } else return;
  return { ad: ad, tema: 'kamp', h: '<div class="gov ayrinti detay genisr">' + sahnelik('k-' + id, q ? q[2] : 'kamp', RENK[id]) + '<div class="bilgi">' + bas(ad, null, [['people', S.people]]) + '' + ic + '</div></div>' };
};
P.research = function (id) {
  if (id) {
    var q = D.research[id]; if (!q) return;
    var b = D.rb.filter(function (x) { return x[0] === q.b; })[0];
    return { ad: q.n, h: '<div class="gov ayrinti detay">' + sunak(im(q.s, 150)) + '<div class="bilgi">' + bas(q.n, q.d, [['research', S.research]]) + '<dl class="kunye"><dt>' + (L ? 'Branch' : 'Dalı') + '</dt><dd>' + T(b[1]) + '</dd><dt>' + esc(buyuk(d(U.bilgi))) + '</dt><dd>' + (q.p || T(U.ucretsiz)) + '</dd></dl>' + bol(T(U.malzeme), terkip(q.m, im(q.s, 76), 1)) + bol(T(U.acar), cips(q.y.map(ycip).concat(q.i.map(function (i) { return cip(i); })))) + '</div></div>' };
  }
  return sayfa('research', bol(T(K.bastan), cips(D.openItems.map(function (i) { return cip(i); }).concat(D.openBuilds.map(ycip)))) + D.rb.map(function (b) {
    return bol(T(b[1]), '<ul class="gozler">' + Object.keys(D.research).filter(function (k) { return D.research[k].b === b[0]; }).map(function (k) { var q = D.research[k]; return goz('research-' + k, im(q.s, 76), T(q.n), q.p ? q.p + ' ' + T(U.bilgi) : ''); }).join('') + '</ul>');
  }).join(''));
};
P.guide = function (id) {
  var l = D.help;
  if (!id) return sayfa('guide', '<ul class="konular">' + l.map(function (k) { return '<li><a href="#guide-' + k[0] + '">' + im(k[3][0], 50) + '<span>' + T(k[1]) + '</span>' + '</a></li>'; }).join('') + '<li><a href="#mods">' + im('i:saatcarki', 50) + '<span>' + T(S.mods) + '</span>' + '</a></li><li><a href="#modes">' + im('i:sonmezkor', 50) + '<span>' + T(S.modes) + '</span>' + '</a></li></ul>');
  var n = -1; l.forEach(function (k, i) { if (k[0] === id) n = i; }); if (n < 0) return;
  var k = l[n], ek = { tapinak: 'temples', maden: 'mine', koykur: 'village', ev: 'homestead', uretim: 'research', mevsim: 'seasons', ciftlik: 'farming', kisi: 'character', gez: 'world', birlikte: 'online' }[id];
  return { ad: k[1], h: bas(k[1], null, [['guide', S.guide]]) + '<div class="gov">' + (id === 'tus' ? tuslar() : madde(k[2])) + (ek && ek !== 'online' ? '<p><a class="gec" href="#' + ek + '">' + T(S[ek]) + '</a></p>' : '') +
    '<div class="onson">' + (n ? '<a href="#guide-' + l[n - 1][0] + '">← ' + T(l[n - 1][1]) + '</a>' : '<span></span>') + (n < l.length - 1 ? '<a href="#guide-' + l[n + 1][0] + '">' + T(l[n + 1][1]) + ' →</a>' : '') + '</div></div>' };
};
function tuslar() {
  return '<p>' + (L ? 'These are the default keys. You can change them in the settings. Gamepads work too.' : 'Oyunun ilk tuşları bunlar. Ayarlardan değiştirebilirsin. Oyun kolu da çalışır.') + '</p><div class="tuslar">' + D.keys.map(function (b) {
    return '<div><h2>' + T(b[0]) + '</h2><ul>' + b[1].map(function (r) { return '<li><span><kbd>' + T(r[0]).split(L || !/^[A-Z ]+$/.test(d(r[0])) ? '\u0000' : ' ').join('</kbd><kbd>') + '</kbd></span><span>' + T(r[1]) + '</span></li>'; }).join('') + '</ul></div>';
  }).join('') + '</div>';
}
function yardim(id) { return D.help.filter(function (k) { return k[0] === id; })[0]; }
P.online = function () { return sayfa('online', madde(yardim('birlikte')[2]) + '<p><a class="gec" href="#privacy">' + (L ? 'What your friend’s computer learns when you play online' : 'Birlikte oynarken hangi bilgiler paylaşılır') + '</a></p>', [['guide', S.guide]]); };
P.mods = function () { return sayfa('mods', madde(Y.modlar), [['guide', S.guide]]); };
P.modes = function () { return sayfa('modes', '<ul class="satir duz">' + D.modes.map(function (q) { return satir('', T(q[0]), p(q[1])); }).join('') + '</ul>', [['guide', S.guide]]); };
P.quests = function () {
  return sayfa('quests', '<ul class="kucukler">' + ['sides', 'homestead', 'village', 'achievements'].map(kisayol).join('') + '</ul><ol class="adim">' + D.quests.map(function (q) { return '<li><div><h3>' + T(q[1]) + '</h3>' + p(q[2]) + '</div></li>'; }).join('') + '</ol>');
};
P.sides = function () { return sayfa('sides', '<ul class="satir">' + D.sides.map(function (q) { return satir(q[3], T(q[0]), p(q[1]) + odul(q[2])); }).join('') + '</ul>', [['quests', S.quests]]); };
P.achievements = function () { return sayfa('achievements', '<ul class="satir duz dar">' + D.ach.map(function (q) { return satir('', T(q[0]), p(q[1])); }).join('') + '</ul>', [['quests', S.quests]]); };
P.homestead = function () {
  return sayfa('homestead', D.home.map(function (b, i) { return bol((i + 1) + '. ' + T(b[0]), '<p>' + T(b[1]) + '</p><ul class="satir">' + b[2].map(function (q) { return satir(q[2], T(q[0]), p(q[1])); }).join('') + '</ul>' + (b[3].length || b[4] ? '<p style="margin:16px 0 0">' + T(U.odul) + ':</p>' + odul(b[3], b[4]) : '')); }).join(''), [['quests', S.quests]]);
};
P.village = function () {
  return sayfa('village', '<section>' + madde(yardim('koykur')[2]) + '</section>' + D.village.map(function (b) { return bol(T(b[0]), '<p>' + T(b[1]) + '</p><ul class="satir">' + b[2].map(function (q) { return satir(q[4], T(q[0]), p(q[1]) + malz(q[2])); }).join('') + '</ul>'); }).join(''), [['quests', S.quests]]);
};
P.character = function () {
  function huy(l) { return '<ul class="satir">' + l.map(function (q) { return satir(q[1], T(q[0]), p(q[2])); }).join('') + '</ul>'; }
  function sec(b, l) { return '<div class="secenek"><p>' + T(b) + '</p>' + l.map(function (q) { return '<p><b style="color:var(--kemik)">' + T(q[0]) + ':</b> ' + T(q[1]) + '</p>'; }).join('') + '</div>'; }
  return sayfa('character', bol(T(K.iyi), huy(D.good)) + bol(T(K.kotu), huy(D.bad)) + bol(T(K.beceri), '<ul class="satir duz">' + D.skills.map(function (q) {
    return satir('', T(q[1]), p(q[2]) + '<p>' + T(K.seviye) + ': ' + q[3].map(T).join('. ') + '.</p><div>' + sec(K.s5, q[4]) + sec(K.s10, q[5]) + '</div>');
  }).join('') + '</ul>'), [['people', S.people]]);
};
P.effects = function () {
  function l(i) { return '<ul class="satir">' + D.effects.filter(function (q) { return q[0] === i; }).map(function (q) { return satir(q[2] || 'h:bilinmeyen', T(q[1]), p(q[3])); }).join('') + '</ul>'; }
  return sayfa('effects', bol(L ? 'Good' : 'İyi durumlar', l(1)) + bol(L ? 'Bad' : 'Kötü durumlar', l(0)), [['guide', S.guide]]);
};
P.farming = function () {
  function hayvan(l, sev) { return '<ul class="satir">' + l.map(function (q) { return '<li>' + figur('c-' + q[0], 56) + '<h3><a href="#creature-' + q[0] + '">' + T(D.creatures[q[0]].n) + '</a></h3>' + p(q[1]) + '<p>' + T(U.nerede) + ': ' + T(q[2]) + '</p>' + cips(q[sev].slice(0, 6).map(function (i) { return cip(i); })) + '</li>'; }).join('') + '</ul>'; }
  return sayfa('farming', bol(T(K.ekin), '<div class="sar" tabindex="0" role="region" aria-label="' + T(K.ekin) + '"><table><thead><tr><th>' + T(K.ekinAd) + '</th><th>' + T(K.mevsim) + '</th><th>' + T(K.sure) + '</th><th>' + T(K.urun) + '</th></tr></thead><tbody>' + D.crops.map(function (q) {
    return '<tr><td>' + cip(q.t[0]).replace(T(D.items[q.t[0]].n), T(q.n)) + '</td><td>' + (q.s.length === 4 ? (L ? 'All year' : 'Her mevsim') : q.s.map(function (m) { return T(D.seasons[m]); }).join(', ')) + (q.gece ? ' (' + T(K.gecebuyur) + ')' : '') + '</td><td>' + say(q.g) + ' ' + T(U.gun) + '</td><td>' + cip(q.u[0], q.u[1] === q.u[2] ? q.u[1] : q.u[1] + '-' + q.u[2]) + '</td></tr>';
  }).join('') + '</tbody></table></div>') + bol(T(K.besi), hayvan(D.livestock, 4)) + bol(T(K.evcil), hayvan(D.pets, 3)) + bol(T(yardim('ciftlik')[1]), madde(yardim('ciftlik')[2])));
};
P.seasons = function () {
  var dev = Object.keys(D.creatures).filter(function (c) { return D.creatures[c].g === 'dev'; });
  return sayfa('seasons', '<section>' + madde(yardim('mevsim')[2]) + '</section>' +
    bol(T(K.senlik), '<ul class="satir">' + D.fests.map(function (q, i) { return satir(q[2], T(q[0]), '<p>' + T(D.seasons[i]) + '. ' + T(q[1]) + '</p>'); }).join('') + '</ul>') +
    bol(T(K.dev), '<ul class="gozler">' + dev.map(cgoz).join('') + '</ul>') +
    bol(T(K.afet), '<ul class="satir">' + D.disasters.map(function (q) { return satir(q[3], T(q[0]), p(q[1])); }).join('') + '</ul>') +
    bol(T(K.hava), '<ul class="satir duz dar">' + D.weather.map(function (q) { return satir('', T(q[0]), p(q[1])); }).join('') + '</ul>') +
    bol(T(K.goc), '<ul class="satir duz">' + D.herds.map(function (q) { return satir('', T(q[1]), q[2].map(function (y, i) { return '<p>' + T(D.seasons[i]) + ': ' + T(y) + '</p>'; }).join('')); }).join('') + '</ul>') +
    bol(T(K.ayrintili), madde(yardim('olay')[2])));
};
P.temples = function () {
  return sayfa('temples', '<section>' + madde(yardim('tapinak')[2]) + '</section><section><ul class="satir duz">' + D.temples.map(function (q) { return satir('', T(q[1]), '<p><a class="gec" href="#region-' + q[0] + '">' + T(D.regions[q[0]].n) + '</a></p>' + p(q[3]) + '<div class="cips"><span class="cip">' + T(K.sandik) + '</span>' + cip(q[2]) + '</div>'); }).join('') + '</ul></section>' +
    bol(T(K.altisi), cips([cip(D.templeHeart)])), [['world', S.world]]);
};
P.mine = function () {
  var ds = Object.keys(D.creatures).filter(function (c) { return D.creatures[c].g === 'maden'; });
  return sayfa('mine', '<img class="genis" src="img/s-maden.webp" alt=""><section>' + madde(yardim('maden')[2]) + '</section>' + bol(T(K.isler), '<ul class="satir">' + D.mineJobs.map(function (q) { return satir(q[2], T(q[0]), p(q[1])); }).join('') + '</ul>') +
    bol(T(K.kart), '<ul class="satir dar">' + D.mineCards.map(function (q) { return '<li>' + im(q[1], 44) + '<p style="color:inherit">' + T(q[0]) + '</p></li>'; }).join('') + '</ul>') + bol(T(U.dusmanlar), '<ul class="gozler">' + ds.map(cgoz).join('') + '</ul>'), [['world', S.world]]);
};
P.ship = function () {
  var ds = Object.keys(D.creatures).filter(function (c) { return D.creatures[c].g === 'gemi'; });
  return sayfa('ship', '<section><p class="sozler">' + T(D.ship.yaz) + '</p><p class="sozler">' + T(D.ship.alt) + '</p></section>' + bol(T(U.dusmanlar), '<ul class="gozler">' + ds.map(cgoz).join('') + '</ul>'), [['world', S.world]]);
};
P.games = function () { return sayfa('games', D.games.map(function (g) { return bol(T(g[1]), madde(g[2]) + '<div class="cips"><span class="cip">' + T(K.kazan) + ':</span>' + cip(g[3][0], g[3][1]) + '</div>'); }).join(''), [['guide', S.guide]]); };
P.endings = function () {
  var r = { yak: 's-deniz-feneri-yandi', nobet: 's-nobet-kuyuda', birak: 's-karanligi-birak' };
  var o = sayfa('endings', '<button class="dugme" type="button" id="goster">' + T(K.sonAc) + '</button><div id="sonlar" hidden>' + D.ends.map(function (e) { return bol(T(e[1]), '<img class="genis" src="img/' + r[e[0]] + '.webp" alt="" loading="lazy">' + p(e[2]) + p(e[3])); }).join('') + '</div>', [['quests', S.quests]]);
  o.kur = function () { $('#goster').onclick = function () { $('#sonlar').hidden = false; this.hidden = true; $('#sonlar h2').tabIndex = -1; $('#sonlar h2').focus(); }; };
  return o;
};
var POSTA = '<a href="mailto:' + Y.posta + '">' + Y.posta + '</a>';
function dolgu(s) {
  return s.replace('{posta}', POSTA).replace('{terms}', '<a href="#terms">' + T(S.terms) + '</a>').replace('{privacy}', '<a href="#privacy">' + T(S.privacy) + '</a>')
    .replace('{godot}', '<a href="https://godotengine.org/license" rel="noopener">godotengine.org/license</a>')
    .replace('{gh}', '<a href="https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages" rel="noopener">GitHub Pages</a>');
}
var YASAL = ['privacy', 'terms', 'credits', 'contact'], YSIMGE = { privacy: 'a:kilit-acik', terms: 'a:gorev-gunlugu', credits: 'a:favori', contact: 'i:mektup' }, YSANAT = { privacy: 'k-saatci', terms: 'k-kitapci', credits: 'k-calgici', contact: 'c-baykus' };
var BSIMGE = {
  privacy: ['h:yildiz', 'a:koyluler', 'a:ansiklopedi', 'a:kaydet', 'a:iki-oyuncu', 'i:mektup', 'a:gorev-gunlugu', 'h:bayrak', 'i:havuc', 'a:sirala'],
  terms: ['a:buyuk-harita', 'a:kilit-acik', 'a:foto', 'i:saatcarki', 'a:iki-oyuncu', 'a:yapi-modu', 'a:ansiklopedi', 'h:tehlike', 'i:mektup'],
  credits: ['a:favori', 'i:saatcarki', 'i:tuy', 'i:plak']
};
function yol(s) { return s.replace(/%APPDATA%[^\s<]*/, function (x) { return kopyali(x); }); }
function kopyali(x) { return '<span class="yol"><code>' + x.replace(/\\/g, '\\<wbr>') + '</code><button type="button" class="kopya" data-kopya="' + x + '">' + T(Y.iletisim.kopya) + '</button></span>'; }
function yasalMadde(l) {
  l = l.map(function (x) { return yol(dolgu(T(x))); }); if (l.length === 1) return '<p>' + l[0] + '</p>';
  var g = /:$/.test(l[0]) ? '<p>' + l.shift() + '</p>' : ''; return g + '<ul class="damla">' + l.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>';
}
function yasalNav(k) { return '<nav class="yasalnav" aria-label="' + (L ? 'Legal' : 'Yasal') + '">' + YASAL.map(function (x) { return '<a href="#' + x + '"' + (x === k ? ' aria-current="page"' : '') + '>' + im(YSIMGE[x], 44) + '<span>' + T(S[x]) + '</span></a>'; }).join('') + '</nav>'; }
function yasalKur() {
  var b = [].slice.call(document.querySelectorAll('.icinde button')), h = [].slice.call(document.querySelectorAll('.ysec')), det = $('.icinde');
  if (!det) return;
  det.open = matchMedia('(min-width:1021px)').matches;
  b.forEach(function (x, i) { x.onclick = function () { h[i].scrollIntoView({ behavior: VFX.acik ? 'smooth' : 'auto', block: 'start' }); $('h2', h[i]).focus({ preventScroll: true }); if (!matchMedia('(min-width:1021px)').matches) det.open = false; }; });
  function bak() { var n = 0; h.forEach(function (x, i) { if (x.getBoundingClientRect().top < innerHeight * .34) n = i; }); if (innerHeight + scrollY > document.documentElement.scrollHeight - $('#alt').offsetHeight * .4) n = h.length - 1; b.forEach(function (x, i) { x.classList.toggle('su', i === n); }); }
  window.addEventListener('scroll', bak, { passive: true }); temizlik.push(function () { window.removeEventListener('scroll', bak); }); bak();
}
['privacy', 'terms', 'credits'].forEach(function (k) {
  P[k] = function () {
    var l = Y.yasal[k], g = BSIMGE[k];
    return { ad: S[k], h: bas(S[k], Y.yasalSoz[k], null, YSANAT[k]) + '<div class="gov yasal">' + yasalNav(k) + '<div class="yasal-i"><details class="icinde" open><summary>' + T(Y.iletisim.icinde) + '</summary><ol>' +
      l.map(function (b) { return '<li><button type="button">' + T(b[0]) + '</button></li>'; }).join('') + '</ol>' + (k !== 'credits' ? '<p class="tarih">' + esc(d(Y.yasalNot) + d(Y.tarih) + d(Y.yasalNot2)) + '</p>' : '') + '</details><div class="ysecler">' +
      l.map(function (b, i) { return '<section class="ysec' + (k === 'privacy' && !i ? ' ozet' : '') + '"><header><span class="ysim" aria-hidden="true">' + im(g[i], 54) + '</span><h2 tabindex="-1">' + T(b[0]) + '</h2></header>' + yasalMadde(b[1]) + '</section>'; }).join('') + '</div></div></div>', kur: yasalKur };
  };
});
P.contact = function () {
  var I = Y.iletisim, c = Y.yasal.contact;
  return { ad: S.contact, h: bas(S.contact, Y.yasalSoz.contact, null, YSANAT.contact) + '<div class="gov yasal">' + yasalNav('contact') +
    '<section class="mektup"><div class="mektup-r" aria-hidden="true">' + im('i:mektup', 170) + '</div><div><h2>' + T(c[0][0]) + '</h2><p>' + T(c[0][1][0]).replace(/:? ?\{posta\}/, '.') + '</p><p class="adres">' + POSTA + '</p><div class="dugmeler"><a class="dugme" href="mailto:' + Y.posta + '">' + T(I.yaz) + '</a><button type="button" class="dugme koyu" data-kopya="' + Y.posta + '">' + T(I.kopyala) + '</button></div></div></section>' +
    '<section class="ybol"><h2>' + T(I.konu) + '</h2><ul class="konu">' + I.konular.map(function (q) { return '<li><a href="mailto:' + Y.posta + '?subject=' + encodeURIComponent(d(q[2])) + (d(q[3]) ? '&amp;body=' + encodeURIComponent(d(q[3])) : '') + '">' + im(q[0], 76) + '<b>' + T(q[1]) + '</b></a></li>'; }).join('') + '</ul></section>' +
    '<section class="ybol"><h2>' + T(c[1][0]) + '</h2><ol class="uclu">' + I.adim.map(function (x) { return '<li>' + T(x) + '</li>'; }).join('') + '</ol><p>' + T(I.adimAc) + '</p><p>' + T(I.gunluk) + '</p>' + yol(esc('%APPDATA%\\Godot\\app_userdata\\Blotwood\\logs\\godot.log')) + '</section>' +
    '<section class="ybol"><h2>' + T(c[2][0]) + '</h2><p>' + dolgu(T(c[2][1][0])) + '</p></section></div>' };
};
document.addEventListener('click', function (e) {
  var b = e.target.closest('[data-kopya]'); if (!b) return;
  var x = b.dataset.kopya, eski = b.dataset.yazi || (b.dataset.yazi = b.textContent);
  function oldu() { b.textContent = d(Y.iletisim.tamam); b.classList.add('oldu'); if (e.detail) VFX.kivilcim(e.clientX, e.clientY, 14); setTimeout(function () { b.textContent = eski; b.classList.remove('oldu'); }, 1800); }
  function elle() { var t = document.createElement('textarea'); t.value = x; t.style.cssText = 'position:fixed;top:0;opacity:0'; document.body.appendChild(t); t.select(); var o = false; try { o = document.execCommand('copy'); } catch (q) { /* izin yoksa yazı elle seçilir */ } t.remove(); b.focus(); if (o) oldu(); }
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(x).then(oldu, elle); else elle();
});


/* ---- arama ---- */
var dizin = [];
function dizinKur() {
  dizin = [];
  function ek(h, ad, tur, r) { dizin.push([h, d(ad), duz(d(ad)), d(tur), r]); }
  Object.keys(P).forEach(function (k) { if (S[k] && k !== 'home') ek(k, S[k], L ? 'Page' : 'Sayfa', ''); });
  D.help.forEach(function (k) { ek('guide-' + k[0], k[1], S.guide, k[3][0]); });
  Object.keys(D.regions).forEach(function (k) { ek('region-' + k, D.regions[k].n, U.bolum, ''); });
  Object.keys(D.items).forEach(function (k) { ek('item-' + k, D.items[k].n, Y.tur[D.items[k].t], 'i:' + k); });
  Object.keys(D.builds).forEach(function (k) { ek('build-' + k, D.builds[k].n, S.builds, 'y:' + k); });
  Object.keys(D.creatures).forEach(function (k) { ek('creature-' + k, D.creatures[k].n, D.creatures[k].d ? U.dusmanlar : U.hayvanlar, k === 'yanki' ? '' : 'c:' + k); });
  D.heroes.concat(D.people).forEach(function (q) { ek('person-' + q[0], q[1], S.people, 'k:' + q[0]); });
  Object.keys(D.research).forEach(function (k) { ek('research-' + k, D.research[k].n, S.research, D.research[k].s); });
}
function bul(q) {
  var a = duz(q.trim()); if (!a) return [];
  return dizin.map(function (e) { var i = e[2].indexOf(a); if (i < 0) return null; return [i === 0 ? (e[2] === a ? 0 : 1) : e[2][i - 1] === ' ' ? 2 : 3, e]; }).filter(Boolean).sort(function (x, y) { return x[0] - y[0] || x[1][2].length - y[1][2].length; }).slice(0, 14).map(function (x) { return x[1]; });
}
function araKutu(id) { return '<div class="ara" role="search"><label class="gizli" for="' + id + '">' + T(U.ara) + '</label><input id="' + id + '" type="search" autocomplete="off" placeholder="' + T(U.ara) + '"><div class="sonuc" hidden></div></div>'; }
function araKur(kok) {
  kok.querySelectorAll('[role=search]').forEach(function (k) {
    var g = $('input', k), s = $('.sonuc', k), sec = -1;
    function ciz() {
      sec = -1; if (!g.value.trim()) { s.hidden = true; return; }
      var l = bul(g.value); s.hidden = false;
      s.innerHTML = l.length ? l.map(function (e) { var r = e[4]; return '<a href="#' + e[0] + '">' + (r ? im(r, 38) : '') + '<span>' + esc(e[1]) + '</span><small>' + esc(e[3]) + '</small></a>'; }).join('') : '<p>' + T(U.aramaYok) + '</p>';
    }
    g.oninput = ciz; g.onfocus = ciz;
    g.onkeydown = function (e) {
      var l = s.querySelectorAll('a');
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { if (!l.length) return; e.preventDefault(); sec = (sec + (e.key === 'ArrowDown' ? 1 : -1) + l.length) % l.length; l.forEach(function (x, i) { x.classList.toggle('sec', i === sec); }); l[sec].scrollIntoView({ block: 'nearest' }); }
      else if (e.key === 'Enter' && l.length) { e.preventDefault(); l[Math.max(0, sec)].click(); }
      else if (e.key === 'Escape') { s.hidden = true; }
    };
    s.onclick = function (e) { if (e.target.closest('a')) { s.hidden = true; g.value = ''; } };
    k.addEventListener('focusout', function (e) { if (!k.contains(e.relatedTarget)) setTimeout(function () { s.hidden = true; }, 150); });
  });
}

/* ---- üst ve alt ---- */
var SIMGE = { guide: 'a:ansiklopedi', quests: 'a:gorev-gunlugu', sides: 'h:bayrak', homestead: 'y:cadir', village: 'h:koy', achievements: 'a:favori', modes: 'i:sonmezkor', world: 'a:buyuk-harita', seasons: 'i:kartopu', temples: 'h:isikli-yol', mine: 'h:maden', ship: 'h:hayaletgemi', endings: 'h:yanan-isik-kulesi', items: 'i:sirtcantasi', builds: 'y:kulube', research: 'y:arastirmamasa', farming: 'i:havuc', creatures: 'c:lekecik', people: 'k:ash', character: 'a:beceriler', effects: 'i:merhem', games: 'i:isikkristali', online: 'a:iki-oyuncu', mods: 'i:saatcarki' };
var USTTE = ['guide', 'world', 'items', 'builds', 'creatures', 'people', 'research', 'quests'];
var GRUP = [[['Oynamak', 'Playing'], ['guide', 'quests', 'sides', 'homestead', 'village', 'achievements', 'modes']], [['Dünya', 'World'], ['world', 'seasons', 'temples', 'mine', 'ship', 'endings']], [['Üretmek', 'Making things'], ['items', 'builds', 'research', 'farming']], [['Canlılar ve insanlar', 'Creatures and people'], ['creatures', 'people', 'character', 'effects', 'games']], [['Birlikte ve modlar', 'Together and mods'], ['online', 'mods']], [['Yasal', 'Legal'], ['privacy', 'terms', 'credits', 'contact']]];
/* üstteki başlıkların altından açılanlar; ilk sıradaki her zaman başlığın kendi sayfası */
var ALT = { guide: ['guide', 'online', 'modes', 'farming', 'effects', 'mods'], world: ['world', 'seasons', 'temples', 'mine', 'ship', 'endings'], people: ['people', 'character', 'games'], quests: ['quests', 'sides', 'homestead', 'village', 'achievements'] };
var ALTAD = { guide: ['Konular', 'Topics'], world: ['Harita', 'Map'], people: ['Kişiler', 'People'], quests: ['Hikâye', 'Story'] };
var BOLGE = ['orman', 'batak', 'kanyon', 'dag', 'ada', 'sehir'];
function ustOge(k) {
  if (!ALT[k]) return '<li>' + a(k) + '</li>';
  return '<li class="alti" data-tema="' + (SAYFATEMA[k] || 'sayfa') + '">' + a(k).replace('<a ', '<a aria-haspopup="true" aria-expanded="false" ') + '<div class="acilir acilir-' + k + '"><ul>' +
    ALT[k].map(function (x) { return '<li><a href="#' + x + '" data-k="' + x + '">' + im(SIMGE[x], 44) + '<span><b>' + T(x === k ? ALTAD[k] : S[x]) + '</b></span></a></li>'; }).join('') + '</ul>' +
    (k === 'world' ? '<div class="acilir-b">' + BOLGE.map(function (b) { return '<a href="#region-' + b + '"><img src="img/' + BRES[b] + '.webp" alt="" loading="lazy"><b>' + T(D.regions[b].n) + '</b></a>'; }).join('') + '</div>' : '') + '</div></li>';
}
/* fareyle üstüne gelince, dokununca ve klavyeyle açılır */
function ustKur() {
  var l = [].slice.call(document.querySelectorAll('.ust .alti')), sayac = 0;
  function ac(x) { clearTimeout(sayac); l.forEach(function (o) { var v = o === x; o.classList.toggle('ac', v); $('a', o).setAttribute('aria-expanded', v); }); }
  ustKapat = function () { ac(null); };
  l.forEach(function (x) {
    var b = $('a', x), p = $('.acilir', x), dok = false;
    x.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { clearTimeout(sayac); sayac = setTimeout(function () { ac(x); }, document.querySelector('.ust .alti.ac') ? 0 : 70); } });
    x.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') { clearTimeout(sayac); sayac = setTimeout(ustKapat, 220); } });
    b.addEventListener('pointerdown', function (e) { dok = e.pointerType !== 'mouse' && !x.classList.contains('ac'); });
    b.addEventListener('click', function (e) { if (dok) { e.preventDefault(); e.stopPropagation(); dok = false; ac(x); } else ustKapat(); });
    p.addEventListener('click', function (e) { if (e.target.closest('a')) ustKapat(); });
    x.addEventListener('keydown', function (e) {
      var h = [].slice.call(p.querySelectorAll('a')), i = h.indexOf(document.activeElement);
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); ac(x); h[(i + (e.key === 'ArrowDown' ? 1 : i < 0 ? 0 : -1) + h.length) % h.length].focus(); }
      else if (e.key === 'Escape' && x.classList.contains('ac')) { b.focus(); ustKapat(); }
    });
    x.addEventListener('focusout', function (e) { if (e.relatedTarget && !x.contains(e.relatedTarget)) ustKapat(); });
  });
}
var ustKapat = function () {};
document.addEventListener('pointerdown', function (e) { if (!e.target.closest('.ust .alti')) ustKapat(); });
function a(k) { return '<a href="#' + k + '" data-k="' + k + '">' + T(S[k]) + '</a>'; }
function cerceve() {
  document.documentElement.lang = dil; $('#atla').textContent = d(U.atla);
  $('#ust').innerHTML = '<a class="marka" href="#home"><img src="img/logo.webp" width="900" height="232" alt="Blotwood Wiki"></a><nav aria-label="' + T(U.menu) + '">' + '<ul class="ustl">' + USTTE.map(ustOge).join('') + '</ul></nav>' +
    '<div class="ust-ara">' + araKutu('a3') + '</div><div class="dil"><button type="button" data-d="tr" aria-label="Türkçe" aria-pressed="' + !L + '">TR</button><button type="button" data-d="en" aria-label="English" aria-pressed="' + !!L + '">EN</button></div>' +
    '<div class="tumu" id="tumu" hidden>' + GRUP.map(function (g) { return '<div><h2>' + T(g[0]) + '</h2>' + g[1].map(function (k) { return a(k).replace('>', '>' + (SIMGE[k] ? im(SIMGE[k], 34) : '')); }).join('') + '</div>'; }).join('') + '</div>' +
    '<div class="arap" id="arap" hidden>' + araKutu('a2') + '</div>';
  $('#altmenu').innerHTML = '<a href="#home" data-k="home">' + im('y:kulube', 34) + '<span>' + (L ? 'Home' : 'Ana sayfa') + '</span></a><a href="#world" data-k="world">' + im('a:buyuk-harita', 34) + '<span>' + (L ? 'Map' : 'Harita') + '</span></a>' +
    '<button type="button" data-p="arap" aria-controls="arap" aria-expanded="false"><img src="data:image/webp;base64,UklGRpIMAABXRUJQVlA4WAoAAAAQAAAAXwAAXwAAQUxQSFIDAAABkAQAjCFJGa/t3bNt27Zt274527Zt27Zte41RT+V8U8n5FRETAP+F3r9xcs+6hbMmjxlqNBqNw8ZPn7/428vWbtl9cP+OjasWzZk2fqTxy0G9u7RpWr1krtRh/h4G8E1TsFrL7saJ81es37rn0OEf/NY/TbVrklx1B8xasWbVnN5lfDU/EZUuSZnOk5dvv/Teht9pPj0gufbn4FRiwUMFHWvbV9eZn77RVYES7bdbujIrdlGgZOV8KRUjzQgTEkyY7sPGsEIgSfu5LEwMawUSFS/KstDMEUj3Q2UOLRWkHF6EXpJwpP0qLTXVKqR+1YtYHhs53KgmpV6J9MVAUoFmBmguTqkrsnzsT0e9nweuUJHxNTGxlSZTAbme0FMZxkaUorKRDW7W0FBf5mNJTsPzBR/sRiMwktEGFQVtZjOj63oCyYotUxg995SXrNDK3XZG4UHSXAquXHpaMIpKLC1w6vS9UXZG4fIa9VnzPhYZv/SUVnLY4yd2Tpd00qpfOhuNnJeA9EYrbwrBqZ28JGs+mJCxyCJP0+uBWTB65SoPArabOG1SEYCgHZy6AUn9UAsbe0YaAOXjuDxxoQL1FCbvMpGB+UzwbU4y3u+Y4Jt0VGAwF7wXRCUgngue8iKimssGj/nTgAwKG7ySmIZ6Kx+8l4wEFFT44O1QEpotjPBKIAVIF8sIL/hTgEGc8JwfBedTnPCMHwFI/YwTXgwhAJmfcsI7KQhAktOc8H4iAuAyy8oITzgTAFX5S4KPGE4BwLnGfoULxhszZ3WSB6DLMOWR4IGPVhpb5iIAAO75xl2y/JBQCFiuzVhcKxcJANCF1Z505Fmc8oVQYi9NyLVIyMO7NwYtqhtA5Eu1S1iGfCVKFM2f1UcPUMRkkWe9dHPg9AKEftSw9WWMNGE6fb7jCAMXKLD5VII029sdOxsEsdEWG77FJgntcVd3DtWxAW3yWqtNkjA8fOt4PR8AbeK2VinCbnl1pTIwb2ORgcIWvtOFGzRIkPM6C/AvG+UwgRhZGH6GOd86CvFNTvg5ZnjjqIdp4WeZK9oh4kgi+HlWindAxCAP+JlWif4RZVGQCn6u2a+L73rfAH6+nr3uiG+8mZYYfsYqj1Kjdhw/s3dy1QA1/IcNVlA4IBoJAACwJgCdASpgAGAAPjEWiEMiISEU66Y8IAMEsoBnrk5o+8x9/O37jV9z/W+r3boeYz9kvXL9Hf+79QD+4f47rJfQA8t39xvhc/dDCGuxf/GfjN5w+Kr0R7Yck56L7f/ouFHgBexP8N+SfCOgA+r/+b/MDzytSa9T/3f5acxFQA/OX/U+4D5If9r/P/kP7Wfoj/s+4L/LP6n/u/uB7/P7W+xv+qTdDCeLgD/YtuXdiEF3oMgVKl7+l2STk+hxTnvo1mHpjSOZ6Z14qOSoRrfkELLCuDj7I4/zZiDBGOQkuud4SPVNB76ZKTytJ5Xr+ULOV4dHg0gAi7/rVbiYz0yvMs63bebI1n7Opmjvq0o8meVX0D8uIb6XBioJTba9vSKo/1t9PStDN2fureSZIp5Q11j+r8/pyXcoglqYm07f/9gA/v7Yw///3ervM2EWuJAIs6F5DhkNn3kECiEfevTfNUYDsrBprHbdWDPVv3C5RFMXQF40376nOUOFpVMvoV41a+Ez1M/7+ZvVJy3VE1XujiKi8Kx9VbbVBbpY45Iusun/Xzos0RCCQgVjZfX228LVJlEdsgNTKJY3eWRkC1CagmB9rwfbYAFUkahbo6w06id4U3he517xN4TSJEOCBrWoq206AFkWqblE1rTrtzn38L9/D600D7sS9vr8HyZvSowtvOwt/rn/WiR8cbv3VrLj1Dcz6n/wxh+A8RSmbqdlvI+ar1nnE97J94ds9oT/SWaBR7JutA/P+g2g5xYtE3MtHpyEqFyfUntJ+ZwCNSs+Z93EcBedN/sfPbgWk8jb5NeDSvj96hOBjZ9YO/kuO2DKsnuf+fiYNuH2bXyVIOnEdMlEFnRSh4/jlQJ17kon0SmjKnYubZIzY6LblbsHi37Ff0LN63edojFNB629M3FUeUKML4s1kA5vScrH1m/U3TDKd+lO7AfLBgLyrCmqmARyPhs4fLvcPKoL/iYpkryzUKDkLk/LGc3u4A9aUVhBY72IR3iH4nC6JHLRcJL/ruuW0RWw2gaQa3tB14bqVHV19T3Ck7mXcJoTU1b3JMBhA9PKNLTUjB6PJiW2gdlOt+kJfsEbg2CcHZP5sm9IoaZdVzXm6u0NX8EZloY7BuxifPTW/1FN1jNxYrDRL+pjjwNrenaByjY2MYMs3eJOcWdMUjlPi7SWtx82rIfTobKCdK6m42+8HCd8kfUMiZSV3VdpimvTHJdfQ88JFv4Vw8GSzBk+PGFfmePJ83GZzEBuNQlMBlQNfvsc1db5+LoliOTo4dRDhrx+2wE9UA38AbKGTozDD+E8XpVolPzFKfBYGPQq0aIaNerj5v1xWCa2Utfs3Pg+skQcneh4dzw51Ijq+85GQw86Yl7vQMAfWCNknKaQgSQ02K004BhsKqIxVIFDr6ySvHXrLDUVKtvktBwWCkbz58dVdJyyHEG9YM19+FQZ+Vsa63oP6ZSHjzslYA/YurnMh8vc+NWCNOgE/+raEJ+QLud/LPPF7nVawQQtKAoNN/hAxdbRyARqBynDgpa8P/enLDU7+yz99oxdlbvLcfxpDPSyfUbuNrQMjP9p0jiUe2dravVqHjH5rYkR9VOBghleneWTVcJ8/MpktPJrNEtLPkaLWLhYhl3X52PyO94pcXItM8MbajMnupcb8rVcY4OhBr46KyiCPbtWPLRvaHb0NAQ4n9NSia+6np4du3RrOIyDF8aeib9s8XWrYXoVCd9tpELoNL/UfO/KrTgNaOyLGl+zZrjl5hkDmoufMRW15eOFmpZfSPSXkBprZ6PGwOTRJaPGhTmpjAk1IgZTACKTJ9GDL10QTZbLouQ6vemy9DrLAMsU+8fenLfT0TYqSeQzHLdfj/53Vgc9zKMLxCrZbGZjVL90YYCWT8PWb5580NJ8Kdzb2VSa3tjMBJAGuyaZpCwMTeCGMZTOXR09uGPcMCS/IkOvoOwS1PCjbq1pNXcn5vMl9OvI8MTXclmeaKmF/zbX2s0kZ5TGYhqkywupbH8QzoSQurh9t+/f9doos8jHphkb/I5NebKtcLaDrUfWdNpSz11RMew789i0BevzsPs/lPY5UbNGr1TqC507svswNZkt1cRtirgVgAV0H2AKW+Cxw2a5NN+R08SN2XvJHGFSudOqWKj3aLXOcTt9W+ukN3XHrd4h5FjYCpy0SGJ6n4mhFJ6BHrGB4VxJY5IJRHFH8nC3UBylAMTh7hLh3hYV98I7OGtV9zg0nDd31DkQqis1HBmeCr+zsF9ceKm1+HLV5PJqhkYgfHXFMhfv8JZGXHkBBJZnSuskE/WZgccp+O46riFwvfWRgXex6ETyS6wIJM1L5EG7C+wyYY06aiTw5R9DUSr0zmQXovGc1M6xpjQhsbH/+l1lFIn+TMs5C4KJt+Cc/obzCcipCzimsU79qUpg6V0IHXH8H4g+Wewom7q4TWfloxP/gvZK0SZ6ES8KV9uBIxSidkDbHBnXiXNk1riEvuSBKuQPgpednXsSPp1WxQLDsbxeBNI6m7cE8T+cgJ5S6buQ8TNrKr/2zqbDNFm6jt7jxdXXrWHS01cuoRpqmx9zTq+WcKPPEpn6DYWmHn4QH8BjLROQaI+hT2p1rqo8ef+G9Iw7J998z1GE1SmEzbnvoEJ/sLMA5UNaUP9uS1+fyFqix/GredtWEC5pnZWkmxOrM/+qAYFjerf8F3QpUFsdXFlYivOZuowPQ/2u5YWRtikiH33chOANV8FVpmYysGuDwAkrzeAKn6waV8D3hHB0+WHZoPruOVlsC+u17M+NInV3/kGO9j6egDYvbxHaJY8rB2rxgyR01MiEs2+aQHoCdPQnC9X/r9v7fIH7/iv2Z9ZDgXtP8hWAmNMbi4EDSKIwy5fwrK1WiANSGTO5MqAYIxXmjXqxFZ8nY+lYRdVrSlG6i+EplCsMIGigA0YoYHNiAAGMnZcQEYRf7mdJjGbYn+R4nwMEnHU2Ggd7WaHz7y59xwokfg4AwWNaF8UMYT8KX/3wMnDvGocw9dHHQrm5vX7AnGFRCK+0DZer0RowJOguxtXCCgcJ6mIqDQEddqBt56E5IKXbT7td/XjSCIXRKSXZapHWh55kX1tFpsGcJwAAAA==" width="34" height="34" alt=""><span>' + (L ? 'Search' : 'Ara') + '</span></button>' +
    '<a href="#items" data-k="items">' + im('i:sirtcantasi', 34) + '<span>' + T(S.items) + '</span></a><button type="button" data-p="tumu" aria-controls="tumu" aria-expanded="false">' + CIZGI + '<span>' + T(U.menu) + '</span></button>';
  $('#altmenu').setAttribute('aria-label', d(U.menu)); araKur($('#ust'));
  document.querySelectorAll('#altmenu button').forEach(function (b) { b.onclick = function () { panel(b.dataset.p, b); }; });
  document.querySelectorAll('#altmenu a').forEach(function (b) { b.onclick = function () { if (location.hash === b.getAttribute('href')) { kapat(); window.scrollTo(0, 0); } }; });
  $('#alt').innerHTML = '<div class="eller" aria-hidden="true"><i></i><i></i></div><div class="alt-o" aria-hidden="true"></div><div class="alt-ic"><div class="alt-m"><a class="alt-l" href="#home"><img src="img/logo.webp" width="900" height="232" alt="Blotwood Wiki"></a><p>' + T(Y.giris.home) + '</p><a class="dugme" href="#contact">' + T(Y.iletisim.bizeyaz) + '</a></div><nav class="alt-g" aria-label="' + T(U.menu) + '">' +
    [[0], [1], [2, 4], [3]].map(function (q) { return '<div>' + q.map(function (i) { var g = GRUP[i]; return '<p class="alt-b">' + T(g[0]) + '</p><ul>' + g[1].map(function (k) { return '<li>' + a(k) + '</li>'; }).join('') + '</ul>'; }).join('') + '</div>'; }).join('') + '</nav></div>' +
    '<nav class="alt-y" aria-label="' + (L ? 'Legal' : 'Yasal') + '">' + YASAL.map(function (k) { return a(k).replace('>', '>' + im(YSIMGE[k], 38)); }).join('') + '</nav>' +
    '<div class="alt-s"><p>© 2026 SE LOGIC. ' + POSTA + '</p><button type="button" class="efekt" aria-pressed="' + VFX.acik + '"><i aria-hidden="true"></i>' + (L ? 'Effects: ' : 'Efektler: ') + (VFX.acik ? (L ? 'on' : 'açık') : (L ? 'off' : 'kapalı')) + '</button><button type="button" class="dugme koyu yukari">' + T(Y.iletisim.bas) + '</button></div>';
  $('.yukari').onclick = function () { window.scrollTo({ top: 0, behavior: VFX.acik ? 'smooth' : 'auto' }); var h = $('#ana h1'); if (h) h.focus({ preventScroll: true }); };
  $('.efekt').onclick = function () { VFX.degistir(!VFX.acik); };
  var t = $('#tumu'); ustKur();
  t.onclick = function (e) { if (e.target.closest('a')) kapat(); };
  $('#ust').onkeydown = function (e) { if (e.key === 'Escape' && (!t.hidden || !$('#arap').hidden)) { kapat(); } };
  document.querySelectorAll('.dil button').forEach(function (b) {
    b.onclick = function () {
      if (dil === b.dataset.d) return; dil = b.dataset.d; L = dil === 'tr' ? 0 : 1;
      try { localStorage.setItem('blotwood-dil', dil); } catch (e) { /* saklanamazsa bu açılışta geçerli */ }
      var y = window.scrollY; dizinKur(); cerceve(); git(true); window.scrollTo(0, y); $('.dil [data-d=' + dil + ']').focus();
    };
  });
}
function kapat() {
  $('#tumu').hidden = true; $('#arap').hidden = true; document.documentElement.classList.remove('kilit');
  document.querySelectorAll('[aria-controls]').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
}
/* alttaki menü: panel = tumu ya da arap */
function panel(id, dugme) {
  var ac = $('#' + id).hidden; kapat(); if (!ac) return;
  $('#' + id).hidden = false; dugme.setAttribute('aria-expanded', 'true');
  if (matchMedia('(max-width:1020px)').matches) document.documentElement.classList.add('kilit');
  if (id === 'arap') $('#a2').focus(); else $('#tumu').scrollTop = 0;
}
var CIZGI = '<svg viewBox="0 0 34 34" width="34" height="34" fill="none" stroke="currentColor" stroke-width="4.4" stroke-linecap="round" aria-hidden="true"><path d="M5 9.5c8-1.6 15 .8 24-.6M5.500 17.500c7 1 15-1.200 23 .2M5 25.500c9-1.400 14 .9 24-.4"/></svg>';

/* ---- canlandırma ---- */
var sahne = [], temizlik = [];
function temizle() { kuklalar.concat(sahne).forEach(function (k) { if (k) k.sil(); }); temizlik.forEach(function (f) { f(); }); kuklalar = []; sahne = []; temizlik = []; }
function canlandir() {
  var A = $('#ana');
  A.querySelectorAll('.hava').forEach(function (e) { sahne.push(VFX.hava(e, e.dataset.ad)); });
  A.querySelectorAll('.kukla.oto').forEach(function (e) { kuklaKur(e); });
  A.querySelectorAll('.sahnelik').forEach(function (e) { kuklaKur($('.kukla', e), { cevir: $('.cevir', e) }); });
  /* listede üstüne gelinen canlı yürür; telefonda ekrana gelenler */
  A.querySelectorAll('.goz[data-can]').forEach(function (g) {
    function ac() { var e = $('.kukla', g); if (e) kuklaKur(e); }
    if (VFX.acik) { g.addEventListener('pointerenter', ac); g.addEventListener('focus', ac); }
  });
  /* gözlerin arkasında gezen fener */
  if (VFX.acik) A.querySelectorAll('.gozler,.raflar,.satir').forEach(function (l) { l.addEventListener('pointermove', function (e) { var r = l.getBoundingClientRect(); l.style.setProperty('--fx', e.clientX - r.left + 'px'); l.style.setProperty('--fy', e.clientY - r.top + 'px'); }, { passive: true }); });
}
/* sahne dosyaları büyük: yalnız gerektiğinde gelir */
var gelen = {};
function betik(ad, f) { if (gelen[ad] === true) return f(); if (gelen[ad]) { gelen[ad].push(f); return; } gelen[ad] = [f]; var e = document.createElement('script'); e.src = 'js/sahne-' + ad + '.js'; e.onload = function () { var l = gelen[ad]; gelen[ad] = true; l.forEach(function (x) { x(); }); }; document.head.appendChild(e); }
function sahneAc(cv, ad) { if (!cv) return; betik(ad, function () { if (!cv.isConnected) return; var s = VFX.sahne(cv, ad, function () { cv.classList.add('hazir'); }); if (s) sahne.push(s); }); }

/* ---- yönlendirme ---- */
var BAG = { item: 'items', build: 'builds', creature: 'creatures', person: 'people', region: 'world', sides: 'quests', achievements: 'quests', homestead: 'quests', village: 'quests', endings: 'quests', character: 'people', temples: 'world', mine: 'world', ship: 'world', seasons: 'world', online: 'guide', mods: 'guide', modes: 'guide', games: 'people', effects: 'guide', farming: 'guide' };
var ilk = true;
function git(sessiz) {
  var h = location.hash.slice(1) || 'home';
  if (h === 'main-content') { $('#ana').focus(); return; }
  var i = h.indexOf('-'), k = i < 0 ? h : h.slice(0, i), id = i < 0 ? '' : h.slice(i + 1), o = null;
  if (Object.prototype.hasOwnProperty.call(P, k)) o = P[k](id);
  if (!o) o = { ad: U.yok, h: bas(U.yok, U.yokAc) + '<div class="gov"><a class="dugme" href="#home">' + T(U.eve) + '</a></div>' };
  temizle(); document.body.dataset.sayfa = k;
  document.title = k === 'home' ? 'Blotwood Wiki' : d(o.ad) + ' - Blotwood Wiki';
  $('#ana').innerHTML = o.h;
  VFX.tema(o.tema || (k === 'home' ? 'kizil' : SAYFATEMA[k] || 'sayfa')); if (o.kur) o.kur(); araKur($('#ana')); canlandir();
  document.querySelectorAll('#ust nav a, #tumu a, #altmenu a, #alt nav a').forEach(function (x) { if (x.dataset.k === k || (!x.closest('#tumu,.acilir,#alt') && x.dataset.k === BAG[k])) x.setAttribute('aria-current', 'page'); else x.removeAttribute('aria-current'); });
  document.documentElement.classList.remove('kilit');
  ustKapat(); if (!sessiz) { kapat(); window.scrollTo(0, 0); if (!ilk) { var b = $('#ana h1'); if (b) b.focus({ preventScroll: true }); } }
  ilk = false;
}
var basilan = null;
document.addEventListener('click', function (e) { var a = e.target.closest('a[href^="#"]'); basilan = a && e.detail ? [e.clientX, e.clientY, performance.now()] : null; if (a && e.detail && a.matches('.goz,.kapi,.dugme,.raf,.terkip a')) VFX.kivilcim(e.clientX, e.clientY, 16); }, true);
window.addEventListener('hashchange', function () {
  if (location.hash === '#main-content') { git(); return; }
  var b = basilan && performance.now() - basilan[2] < 600 ? basilan : null; VFX.gecis(function () { git(); }, b && b[0], b && b[1]);
});
VFX.zemin($('#zemin')); dizinKur(); cerceve(); git();
window.WIKI = { sayfalar: P, dizin: function () { return dizin; } };
})();
