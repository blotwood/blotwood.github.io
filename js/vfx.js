/* Blotwood wiki: efektler. Ana sahneler, arkadaki mürekkep, sayfa geçişi, hareketli canlılar. Hepsi kapatılabilir. */
(function () {
'use strict';
var AZ = matchMedia('(prefers-reduced-motion:reduce)'), kayit = null;
try { kayit = localStorage.getItem('blotwood-efekt'); } catch (e) { /* saklanamaz */ }
var V = window.VFX = { acik: kayit ? kayit === '1' : !AZ.matches };
if (!V.acik) document.documentElement.classList.add('az');
var dokun = matchMedia('(hover:none)').matches;
function zar(a) { a = Math.sin(a * 127.1 + 3.3) * 43758.5453; return a - Math.floor(a); }
function sik(v, a, b) { return Math.min(b, Math.max(a, v)); }
function yum(a, b, v) { v = sik((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); }
function ara(a, b, u) { return a + (b - a) * u; }
 
/* ---------- küçük WebGL yardımcısı ---------- */
var GUR = 'float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}' +
  'float gur(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}';
function gl_(c, ayar) { try { return c.getContext('webgl', ayar) || c.getContext('experimental-webgl', ayar); } catch (e) { return null; } }
function program(gl, vs, fs) {
  function g(t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS) && !gl.isContextLost()) console.warn(gl.getShaderInfoLog(o)); return o; }
  var p = gl.createProgram(); gl.attachShader(p, g(gl.VERTEX_SHADER, vs)); gl.attachShader(p, g(gl.FRAGMENT_SHADER, 'precision highp float;' + fs));
  gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p);
  var u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0;
  for (var i = 0; i < n; i++) { var q = gl.getActiveUniform(p, i); u[q.name] = gl.getUniformLocation(p, q.name); }
  return { p: p, u: u };
}
function kare(gl) { var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); }
 
/* ---------- fare ---------- */
var F = { x: innerWidth * .62, y: innerHeight * .42, var_: false, son: 0 };
addEventListener('pointermove', function (e) { F.x = e.clientX; F.y = e.clientY; F.var_ = e.pointerType === 'mouse'; F.son = performance.now(); }, { passive: true });
addEventListener('pointerdown', function (e) { F.x = e.clientX; F.y = e.clientY; F.son = performance.now(); }, { passive: true });
document.documentElement.addEventListener('pointerleave', function () { F.var_ = false; });
 
/* ---------- hız: sayfa yavaşlarsa çizim kendiliğinden hafifler. 0 tam, 1 yarı hız, 2 küçük çizim, 3 durgun ---------- */
var SINIR = [1.35e6, .95e6, .42e6, .42e6], ZSINIR = [4e5, 2.6e5, 1.1e5, 1.1e5], olcum = [], olcT = 0, bekleT = 1500, dinle = [];
V.kal = 0; try { V.kal = sik(+sessionStorage.getItem('blotwood-kalite') || 0, 0, 3); } catch (e) { /* saklanamaz */ }
function dusur(k) { if (k <= V.kal) return; V.kal = k; try { sessionStorage.setItem('blotwood-kalite', k); } catch (e) { /* */ } dinle.forEach(function (f) { f(); }); }
/* ekran kartı kullanılmıyorsa (yazılımla çizim) baştan küçük başlar */
function kart(gl) { var e = gl.getExtension('WEBGL_debug_renderer_info'), a = e ? String(gl.getParameter(e.UNMASKED_RENDERER_WEBGL)) : ''; if (/swiftshader|llvmpipe|softpipe|basic render|software/i.test(a)) dusur(2); }
/* iki kare arasının ortancası: tek tük takılma saymaz, sürekli yavaşlık sayar */
function olc_(t) {
  var g = t - olcT; olcT = t; if (t < bekleT || g > 400) { olcum = []; return; } olcum.push(g); if (olcum.length < 12) return; var top = 0; olcum.forEach(function (x) { top += x; }); if (top < 700) return;
  var m = olcum.sort(function (a, b) { return a - b; })[olcum.length >> 1]; olcum = [];
  if (V.kal === 0 && m > 24) dusur(m > 45 ? 2 : 1); else if (V.kal === 1 && m > 42) dusur(2); else if (V.kal === 2 && m > 90) dusur(3);
}
V.dinlen = function () { bekleT = performance.now() + 1200; olcum = []; };
 
/* ---------- ortak döngü ---------- */
var isler = [], don = 0, t0 = performance.now();
function dongu(t) {
  don = 0; olc_(t); isler = isler.filter(function (i) { return !i.bitti; });
  isler.forEach(function (i) { if (!i.gor || document.hidden) return; var ge = t - i.son; if (ge < i.ara - 4) return; i.son = t; i.f(t / 1000, Math.min(.1, ge / 1000)); });
  if (isler.some(function (i) { return i.gor; }) && !document.hidden) don = requestAnimationFrame(dongu);
}
function uyan() { if (!don && !document.hidden) don = requestAnimationFrame(dongu); }
document.addEventListener('visibilitychange', uyan);
function is(el, ara_, f) {
  var i = { f: f, ara: ara_, son: 0, gor: !el, bitti: false }; isler.push(i);
  if (el) { i.g = new IntersectionObserver(function (l) { i.gor = l[l.length - 1].isIntersecting; if (i.gor) uyan(); }, { rootMargin: '80px' }); i.g.observe(el); }
  uyan(); i.sil = function () { i.bitti = true; if (i.g) i.g.disconnect(); }; return i;
}
V.is = is;
 
/* ---------- sahneler: oyunun ana ekranı, aynı katmanlar, aynı ışıklar ---------- */
var SV = 'attribute vec2 a;uniform vec4 R;uniform vec4 G;uniform vec4 UV;varying vec2 u;varying vec2 p;void main(){u=UV.xy+a*UV.zw;p=a;vec2 q=(R.xy+a*R.zw)*G.xy+G.zw;gl_Position=vec4(q,0,1);}';
var SF = {
  /* resim: k kıpırtı, g göz kapağı */
  resim: 'uniform sampler2D D;uniform vec4 C;uniform vec4 A;uniform float T;uniform float K;uniform vec2 L;varying vec2 u;varying vec2 p;void main(){vec2 q=A.xy+p*A.zw;vec2 w=u;if(K>0.)w+=K*vec2(sin(T*.7+q.y*.021+q.x*.008)*1.7+sin(T*1.7+q.x*.05+q.y*.03)*.7,sin(T*.9+q.x*.017)*1.3+sin(T*1.5+q.x*.045)*.6)/A.zw;vec4 c=texture2D(D,w)*C.a;c.rgb*=C.rgb;' +
    'if(L.y>-.5){float x=q.x/18.;float h=26.*sqrt(max(0.,1.-x*x));float us=-h*mix(-.3,1.,L.x)+(1.-L.x)*7.*x*L.y*step(.12,L.x);float al=h*mix(.36,1.,L.x);c*=smoothstep(-.7,.7,q.y-us)*smoothstep(-.7,.7,al-q.y)*smoothstep(0.,.06,L.x);}gl_FragColor=c;}',
  /* yuvarlak ışık: s 1 ise örter, 0 ise parlatır */
  isik: 'uniform vec4 C;uniform float S;varying vec2 p;void main(){vec2 d=(p-.5)*2.;float r=clamp(1.-length(d),0.,1.);r=r*r*(1.6-.6*r)*C.a;gl_FragColor=vec4(C.rgb*r,r*S);}',
  isin: 'uniform float T;varying vec2 p;void main(){vec2 d=(p-.5)*2.;float r=length(d);float a=(atan(d.y,d.x)+T*.022)/6.28318*17.;float n=floor(a);float f=abs(fract(a)-.5);float e=.23+.07*sin(n*2.4);float y=.012/max(r,.05);gl_FragColor=vec4(vec3(1.,.42,.24)*(1.-smoothstep(e-y,e+y,f))*.13*smoothstep(1.,.25,r)*smoothstep(.1,.3,r),0.);}',
  /* fenerin dönen iki kolu */
  kol: 'uniform float T;varying vec2 p;uniform vec2 M;float kol(vec2 d,float a){float x=cos(a),o=sin(a),y=abs(x);vec2 n=normalize(vec2(x,-.12+.2*o));float b=dot(d,n);float w=4.+max(b,0.)*mix(.44,.1,y);w*=1.+.035*sin(b*.023+a*3.)+.02*sin(b*.061);float e=abs(dot(d,vec2(-n.y,n.x)))/w;return step(0.,b)*(1.-smoothstep(.86,1.,e))*(.62+.38*(1.-e))*pow(clamp(1.-b/mix(120.,1300.,y),0.,1.),1.4)*(.35+.65*y);}' +
    'void main(){vec2 d=p*vec2(1720.,720.)-M;gl_FragColor=vec4(vec3(1.,.85,.5)*(kol(d,T)+kol(d,T+3.14159))*.42,0.);}',
  sis: GUR + 'uniform vec4 C;uniform float T;varying vec2 p;void main(){vec2 q=p*vec2(5.,1.6);float a=gur(q+vec2(T*3.,0.))*.55+gur(q*2.3+vec2(-T*4.,T))*.3+gur(q*5.1+vec2(T*6.,-T))*.15;a=smoothstep(.38,.8,a)*smoothstep(0.,.45,p.y)*smoothstep(1.,.6,p.y)*C.a;gl_FragColor=vec4(C.rgb*a,a);}'
};
var ALEV_ARA = .1, BULUT = [2.6, -3.4, 4.2, -2.2, 3, 2];
V.sahne = function (cv, ad, hazir) {
  var S = window.SAHNE && SAHNE[ad]; if (!S) return null;
  var gl = gl_(cv, { alpha: true, premultipliedAlpha: true, antialias: false }); if (!gl) return null; kart(gl);
  var Pr = {}, D = {}, kalan = 0, bitti = false, sira = [], yuk = 0; kare(gl);
  Object.keys(SF).forEach(function (k) { Pr[k] = program(gl, SV, SF[k]); });
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  function doku(k, url) {
    kalan++; var i = new Image(); i.src = url; var bir = function () { sira.push([k, i]); if (!yuk) yuk = requestAnimationFrame(yukle); }; if (i.decode) i.decode().then(bir, function () { if (i.complete) bir(); else i.onload = bir; }); else i.onload = bir;
  }
  /* resimler ekran kartına birer birer gider: hepsi bir karede gidince sayfa donuyor */
  function yukle() {
    yuk = 0; if (bitti) return; var q = sira.shift(), k = q[0], i = q[1]; if (sira.length) yuk = requestAnimationFrame(yukle);
      var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, i);
      [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(function (q) { gl.texParameteri(gl.TEXTURE_2D, q[0], q[1]); });
      D[k] = t; if (!--kalan) { basla(); }
  }
  Object.keys(S.k).forEach(function (k) { doku(k, S.k[k][4]); }); Object.keys(S.f).forEach(function (k) { doku('f:' + k, S.f[k].u); });
 
  var W = 0, H = 0, olc = 1, K = 1, ox = 0, oy = 0, fx = 0, fy = 0, t = 0, son = null, dar = 0, kay = 0, ix = 0, iy = 0;
  function boyut() {
    var r = cv.getBoundingClientRect(), y = sik(devicePixelRatio || 1, 1, r.width < 700 ? 1.6 : 1.25);
    var sn = SINIR[V.kal]; if (r.width * r.height * y * y > sn) y = Math.sqrt(sn / r.width / r.height);
    W = r.width; H = r.height; var w = Math.round(W * y), h = Math.round(H * y); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } olc = y; gl.viewport(0, 0, w, h);
    dar = sik((1100 - W) / 500, 0, 1);
    var dik = +cv.dataset.pay || 1; /* sahnenin kapladığı boy payı: telefonda altı yazıya kalır */
    K = Math.max(W / 1720, H * ara(1, dik, dar) / 720);
    var en = W / K, odak = ad === 'kizil' ? 1090 : 1060, yer = ad === 'kizil' ? ara(.67, .5, yum(1250, 640, en)) : ara(+cv.dataset.yer || .66, .52, yum(1250, 640, en));
    ox = sik(odak - en * yer, 0, 1720 - en); oy = dar > .5 ? 0 : (720 - H / K) * (ad === 'kizil' ? .7 : .85);
  }
  function kul(k) { gl.useProgram(Pr[k].p); return Pr[k].u; }
  /* düzlemden ekrana; d: katmanın yakınlığı */
  function yer(u, x, y, w, h, d) {
    gl.uniform4f(u.R, x, y, w, h);
    var kx = -fx * 26 * d - ox, ky = -fy * 9 * d - oy + kay * (1 - d) * .55;
    gl.uniform4f(u.G, 2 * K / W, -2 * K / H, kx * 2 * K / W - 1, 1 - ky * 2 * K / H);
  }
  function resim(k, d, o) {
    var q = S.k[k]; o = o || {}; var u = kul('resim'), b = o.b == null ? 1 : o.b, by = o.by == null ? b : o.by, ax = o.ax || 0, ay = o.ay || 0;
    var x = q[0] + (o.x || 0), y = q[1] + (o.y || 0), w = q[2], h = q[3];
    if (b !== 1 || by !== 1) { x = ax + (x - ax) * b; w *= b; y = ay + (y - ay) * by; h *= by; }
    if (o.ters) { x += w; w = -w; }
    gl.bindTexture(gl.TEXTURE_2D, D[k]); yer(u, x, y, w, h, d);
    gl.uniform4f(u.UV, 0, 0, 1, 1); var c = o.c || [1, 1, 1, 1]; gl.uniform4f(u.C, c[0], c[1], c[2], c[3]);
    var A = o.goz || q; gl.uniform4f(u.A, A[0], A[1], q[2], q[3]); gl.uniform1f(u.T, t); gl.uniform1f(u.K, o.kip || 0); gl.uniform2f(u.L, o.acik == null ? 1 : o.acik, o.goz ? (o.yan || 0) : -1);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  function film(k, i, x, y, b, d, c) {
    var f = S.f[k], u = kul('resim'); i = i % f.n; gl.bindTexture(gl.TEXTURE_2D, D['f:' + k]); yer(u, x + f.x * b, y + f.y * b, f.w * b, f.h * b, d);
    gl.uniform4f(u.UV, i % f.s / f.s, Math.floor(i / f.s) / f.r, 1 / f.s, 1 / f.r); gl.uniform4f(u.C, c[0], c[1], c[2], 1); gl.uniform4f(u.A, 0, 0, 1, 1); gl.uniform1f(u.K, 0); gl.uniform2f(u.L, 1, -1); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  function isik(x, y, rx, ry, c, d, s) { var u = kul('isik'); yer(u, x - rx, y - ry, rx * 2, ry * 2, d); gl.uniform4f(u.C, c[0], c[1], c[2], c[3]); gl.uniform1f(u.S, s || 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
  function sis(x, y, w, h, c, hiz, d) { var u = kul('sis'); yer(u, x, y, w, h, d); gl.uniform4f(u.C, c[0], c[1], c[2], c[3]); gl.uniform1f(u.T, t * hiz); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
  function korlar(x, y, w, h, yx, yy, n, d, o0, o1, acil, r0, r1) {
    for (var i = 0; i < n; i++) {
      var o = t / ara(o0, o1, zar(i + .5)) + zar(i + 7.3), u = o % 1, k = i * 3.7 + Math.floor(o) * 11.3, g = ara(.7, 1.3, zar(k + 4.1));
      var px = x + w * zar(k) + yx * u * g + (zar(k + 2.7) - .5) * acil * u + Math.sin(u * 8 + k) * 10 * u, py = y + h * zar(k + 1.9) + yy * u * g;
      var a = Math.min(u * 9, 1) * (1 - u) * (.75 + .25 * Math.sin(t * 13 + k)), r = ara(r0, r1, zar(k + 5.3)) * (1 - .4 * u);
      isik(px, py, r * 5, r * 5, [1, .42, .16, a * .55], d); isik(px, py, r * 1.7, r * 1.7, [1, .8, .5, a * 1.6], d);
    }
  }
  function iriGoz(x, y, yan, b, acik, d, sol) {
    var fxk = ix - x, fyk = iy - y, m = Math.hypot(fxk, fyk) || 1, z = Math.min(1, m / 300), gx = Math.sin(t * .5) * .6, gy = .45;
    if (F.var_ || performance.now() - F.son < 2500) { gx = fxk / m * z; gy = fyk / m * z; }
    isik(x, y, 76 * b, 76 * b, [.93, .2, .1, sol * (.86 + .14 * Math.sin(t * 1.3)) * (.35 + .65 * acik)], d, 1);
    [['goz', 0, 0], ['goz-bebek', gx * 4.4, gy * 4], ['goz-isik', 0, 0]].forEach(function (q) {
      var e = S.k[q[0]], lx = e[0] - 40 + 0, ly = e[1] - 40 + q[2], w = e[2], h = e[3], ters = yan < 0 && q[0] !== 'goz-isik';
      if (ters) lx = -lx - w; lx += q[1];
      resim(q[0], d, { x: x + lx * b - e[0], y: y + ly * b - e[1], b: b, ax: x + lx * b, ay: y + ly * b, ters: ters, acik: acik, goz: [ters ? -lx - w + 2 * q[1] * 0 : lx, ly], yan: q[0] === 'goz-isik' ? yan : 1 });
    });
  }
  function kapak() { var c = t % 5.3, o = sik((Math.abs(c - 2) - .02) / .1, 0, 1); if (t % 15.9 > 10.6) o = Math.min(o, sik((Math.abs(c - 2.34) - .02) / .1, 0, 1)); return o; }
  function kucukler(L, d) {
    L.forEach(function (q, i) {
      var o = 7 + 3 * zar(i + .7), f = (t + i * 2.37) % o, a = f > .12 ? sik(Math.abs(f - 1.4) / .1, 0, 1) * sik((o - 1.3 - f) / .12, 0, 1) : f / .12;
      a *= sik((Math.hypot(q[0] - ix, q[1] - iy) - 46) / 24, 0, 1); if (a < .02) return;
      isik(q[0], q[1], 9.5 * q[2], 7 * q[2], [.86, .18, .1, .8 * a], d, .6);
      var e = S.k['goz-kucuk'], b = q[2] / 4.2; resim('goz-kucuk', d, { x: q[0] - 20 * b - e[0] + e[0] * b, y: q[1] - 20 * b * a - e[1] + e[1] * b * a, b: b, by: b * a, ax: q[0] - 20 * b + e[0] * b, ay: q[1] - 20 * b * a + e[1] * b * a });
    });
  }
  function titre(p) { p = p || 0; return .93 + .1 * Math.sin(t * 9 + p) * Math.sin(t * 5.3 + p) + .05 * Math.sin(t * 23 + p); }
  function bulutlar(n, d) { for (var i = 1; i <= n; i++) { var q = S.k['bulut' + i], en = q[2]; var x = (((q[0] + en + BULUT[i - 1] * t * 1.6) % (1720 + en)) + 1720 + en) % (1720 + en) - en; resim('bulut' + i, d + .02 * i, { x: x - q[0] }); } }
  function cerceve(c) {
    var q = S.k['cer-sol'], g = S.k['cer-sag'], en = W / K;
    resim('cer-ust', 1.05, { c: c }); resim('cer-sol', 1.12, { c: c, x: ox - 215 - (dar > .3 ? 260 * dar : 0) }); resim('cer-sag', 1.12, { c: c, x: ox + en - 1505 + (dar > .3 ? 220 * dar : 0) }); resim('cer-ot', 1.25, { c: c });
  }
  var selam = -9;
  var SIY = [[.07, .043, .043, 1], [.04, .047, .05, 1]];
  var sahneler = {
    kizil: function () {
      var aci = 2.7 + t * .4, KX = 1080, KY = 586, en = W / K, sag = ox + en, fk = -Math.max(0, 1560 - sag) * (dar > .5 ? .62 : 1) * (sag < 1560 ? 1 : 0); fk = Math.max(fk, -210);
      resim('gok', .05); var u = kul('isin'); yer(u, 1090 - 640, 292 - 640, 1280, 1280, .07); gl.uniform1f(u.T, t); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      resim('ay', .08); bulutlar(6, .1);
      var tur = Math.floor(t / 19), us = t % 19 / 11, yon = tur % 2 ? -1 : 1; /* karga sürüsü */
      if (us < 1) for (var i = 0; i < 6; i++) {
        var z = i + tur * 7, b = ara(.5, .95, zar(z + .2)), px = ara(560, 1620, us * 1.12 - i * .03), py = ara(300, 120, us) + (zar(z + 1.4) - .5) * 90 + Math.sin(t * 1.1 + i * 2) * 9; if (yon < 0) px = 2180 - px;
        var c = (t * 9 + zar(z) * 20) % 22, no = c < 15 ? Math.floor(c) % 4 : 1, q = S.k['karga' + no]; resim('karga' + no, .14, { x: px - 30 * b - q[0] + q[0] * b, y: py - 30 * b - q[1] + q[1] * b, b: b, by: b, ax: px - 30 * b + q[0] * b, ay: py - 30 * b + q[1] * b, ters: yon < 0 });
      }
      u = kul('kol'); yer(u, 0, 0, 1720, 720, .16); gl.uniform1f(u.T, aci); gl.uniform2f(u.M, 1404 + fk, 245); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      var kam = Math.pow(Math.max(0, Math.abs(Math.sin(aci)) - .8) / .2, 2);
      resim('tepe', .16, { x: fk }); resim('fener', .16, { x: fk }); isik(1404 + fk, 245, 150 * (.8 + .7 * kam), 150 * (.8 + .7 * kam), [1, .76, .4, .4 + .55 * kam], .16);
      var so = Math.sin(t * .85), g = { b: 1 - .002 * so, by: 1 + .0055 * so, ax: 1090, ay: 720, kip: 1 };
      resim('yaratik', .3, g); g.c = [1, 1, 1, .2 + .8 * Math.pow(Math.abs(Math.cos(aci)), 3)]; resim('sirt', .3, g);
      var ac = Math.min(kapak(), 1 - .5 * kam), gy = (720 - 235) * -.0055 * so; iriGoz(1056, 235 + gy, 1, 1, ac, .3, 1); iriGoz(1128, 232 + gy, -1, 1, ac, .3, 1);
      resim('orman1', .42); sis(-60, 440, 1840, 170, [.72, .25, .17, .5], .022, .46);
      kucukler([[250, 520, 4], [356, 498, 5], [520, 524, 3.4], [668, 506, 4.6], [770, 530, 3.2], [1482, 512, 4.4], [1390, 528, 3.2]], .5);
      resim('orman2', .64); korlar(240, 570, 1300, 60, -70, -430, 30, .7, 8, 15, 0, 1.1, 2.4); resim('ucurum', .8);
      var f = titre(), kr = Math.floor(t * 6) % 14; if (kr > 7) kr = 14 - kr;
      film('kopek', kr, KX - 82, KY + 5, .25, .8, [.92, .84, .78]);
      var usteb = Math.abs(ix - KX) < 34 && iy > KY - 110 && iy < KY + 10; if (usteb && t - selam > 3.4) selam = t; var su = (t - selam) / 1.9;
      isik(KX, KY - 1, 54, 9, [0, 0, 0, .75], .8, 1);
      if (su >= 0 && su < 1) film('selam', Math.floor(su * 16), KX, KY, .524, .8, [.97, .91, .85]); else film('ash', kr, KX, KY, .524, .8, [.96, .9, .84]);
      isik(KX + 28, KY - 30, 230 * (.95 + .06 * f), 230 * (.95 + .06 * f), [1, .6, .26, .46 * f], .8); isik(KX + 26, KY - 24, 60, 60, [1, .78, .42, .6 * f], .8);
      sis(-60, 590, 1840, 170, [.29, .1, .086, .5], -.03, .95); cerceve(SIY[0]);
    },
    kamp: function () {
      resim('gok', .04);
      for (var i = 0; i < 26; i++) { var x = zar(i + .1) * 1720, y = 24 + zar(i + .6) * 220; if (Math.hypot(x - 1206, y - 122) < 80) continue; var a = .5 + .5 * Math.sin(t * ara(.8, 2.4, zar(i + 2.3)) + i * 1.9), r = ara(1.6, 3.4, zar(i + 3.7)); isik(x, y, r, r, [.95, .93, .82, a * a * 1.3], .04); }
      bulutlar(4, .06);
      var f = t % 37, gor = 1 - yum(26, 29.5, f) + yum(32, 36, f), go = 1 - yum(25.2, 25.5, f) + yum(36.2, 36.5, f), so = Math.sin(t * .8), yk = 34 * (1 - gor);
      resim('yaratik', .2, { b: 1 - .002 * so, by: 1 + .006 * so, ax: 930, ay: 600, y: yk, kip: 1, c: [1, 1, 1, gor] });
      if (go > .02) { iriGoz(901, 217 + yk, 1, .88, Math.min(kapak(), go), .2, .75 * go); iriGoz(963, 214 + yk, -1, .88, Math.min(kapak(), go), .2, .75 * go); }
      resim('orman1', .3); sis(-60, 330, 1840, 190, [.43, .61, .58, .42], .02, .34); resim('orman2', .42); sis(-60, 400, 1840, 150, [.35, .54, .52, .4], -.028, .46);
      kucukler([[612, 430, 4.4], [742, 452, 3.6], [505, 470, 4], [1346, 438, 4.6], [1462, 456, 3.8], [1230, 464, 3]], .5);
      var ti = titre(), ya = [1, 1, 1, sik(.72 + .28 * ti, 0, 1)]; resim('govde', .56); resim('govde-isik', .56, { c: ya }); resim('yer', .7); resim('yer-isik', .7, { c: ya }); resim('cadir', .72); resim('kutuk', .76);
      var AX = 1080, AY = 566; isik(AX, AY - 26, 340, 340, [1, .52, .2, .5 * ti], .76);
      var o = { x: AX - 100, y: AY - 112 }; resim('ates-arka', .78, o); var an = Math.floor(t / ALEV_ARA), no = Math.floor(zar(an) * 8); if (no === Math.floor(zar(an - 1) * 8)) no = (no + 3) % 8; resim('alev' + no, .78, o); resim('ates-on', .78, o);
      isik(AX, AY - 30, 96, 96, [1, .78, .4, .5 * ti], .78);
      var kr = Math.floor(t * 6) % 14; if (kr > 7) kr = 14 - kr; isik(962, 612, 56, 9, [0, 0, 0, .7], .78, 1); film('ash', kr, 962, 614, .56, .78, [1, .95, .88]); isik(1200, 620, 44, 8, [0, 0, 0, .7], .78, 1); film('kopek', kr, 1200, 622, .276, .78, [1, .94, .86]);
      resim('yagfener', .8); isik(872, 608, 92, 92, [1, .75, .36, .42 * titre(2)], .8); isik(AX, AY - 16, 250, 250, [1, .5, .16, .2 * ti], .8);
      korlar(AX - 26, AY - 62, 52, 14, 8, -330, 38, .8, 3, 6.5, 210, 1.1, 2.4); sis(-60, 600, 1840, 160, [.13, .22, .23, .45], .03, .95); cerceve(SIY[1]);
    }
  };
  function ciz(s, dt) {
    if (bitti) return; if (son === null) boyut(); t = V.acik ? t + dt : 6; son = s;
    var r = cv.getBoundingClientRect(), hx = 0, hy = 0; if (V.acik && F.var_) { hx = sik(F.x / innerWidth * 2 - 1, -1, 1); hy = sik(F.y / innerHeight * 2 - 1, -1, 1); }
    fx += (hx - fx) * (1 - Math.exp(-dt * 3)); fy += (hy - fy) * (1 - Math.exp(-dt * 3)); kay = V.acik ? sik(-r.top, -200, H) / K : 0;
    if (ad === 'kamp') kay = 0;
    ix = (F.x - r.left) / K + ox; iy = (F.y - r.top) / K + oy;
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); sahneler[ad]();
  }
  var i_ = null, ro = null;
  function basla() {
    if (bitti) return; t = 5 + (ad === 'kizil' ? 0 : 8); boyut(); ciz(performance.now() / 1000, .016); if (hazir) hazir();
    ro = new ResizeObserver(function () { if (bitti) return; boyut(); if (!V.acik || !i_) ciz(son, 0); }); ro.observe(cv);
    if (V.acik && V.kal < 3) i_ = is(cv, V.kal ? 33 : 16, ciz);
  }
  function hafifle() { if (bitti || !i_) return; boyut(); i_.ara = 33; if (V.kal > 2) { i_.sil(); i_ = null; V.acik && ciz(son, 0); } }
  dinle.push(hafifle);
  cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); sil(); cv.style.opacity = 0; });
  function sil() { if (bitti) return; bitti = true; dinle = dinle.filter(function (f) { return f !== hafifle; }); if (i_) i_.sil(); if (ro) ro.disconnect(); var x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); }
  return { sil: sil };
};
 
/* ---------- arkadaki mürekkep: leke kenarlardan taşar, fenerden (fareden) kaçar ---------- */
var TEMA = {
  kizil: [[.105, .035, .035], [.86, .17, .12], 0], orman: [[.052, .072, .05], [.55, .5, .2], 4], batak: [[.035, .07, .055], [.36, .62, .3], 4], kanyon: [[.135, .058, .028], [.95, .48, .18], 2],
  dag: [[.06, .08, .105], [.62, .78, .95], 1], ada: [[.025, .075, .085], [.25, .7, .72], 5], sehir: [[.07, .065, .062], [.75, .58, .4], 3], kuyu: [[.05, .03, .075], [.55, .3, .85], 6], maden: [[.045, .048, .085], [.42, .52, .98], 6], kamp: [[.028, .058, .062], [.95, .52, .2], 0], sayfa: [[.075, .048, .038], [.72, .16, .11], 0]
};
var zem = null;
V.tema = function (ad) { var q = TEMA[ad] || TEMA.sayfa; if (zem) zem.hedef(q); document.documentElement.dataset.tema = ad; document.documentElement.style.setProperty('--isik', q[1].map(function (x, i) { return Math.round((x * .55 + [1, .6, .3][i] * .45) * 255); }).join(' ')); };
V.zemin = function (cv) {
  if (zem || !V.acik) return;
  var gl = gl_(cv, { alpha: false, antialias: false }); if (!gl) return; kart(gl);
  kare(gl);
  var P = program(gl, 'attribute vec2 a;varying vec2 p;void main(){p=a;gl_Position=vec4(a*2.-1.,0,1);}', GUR +
    'uniform float T;uniform vec2 B;uniform vec2 M;uniform vec3 C;uniform vec3 V;uniform float Y;uniform float S;varying vec2 p;' +
    'void main(){vec2 q=vec2(p.x,1.-p.y)*B;vec2 w=(q+vec2(0.,S))/520.;float n=gur(w*1.3+T*.02)*.5+gur(w*2.9-vec2(T*.03,T*.012))*.3+gur(w*6.5+vec2(0.,T*.05))*.2;' +
    'float k=min(min(q.x,B.x-q.x),B.x*.5);float e=1.-smoothstep(0.,max((B.x-1240.)*.5+60.,44.),k);float d=length(q-M);float l=exp(-d*d/(340.*340.));' +
    'float m=n*.62+e*.6-l*.75*Y;float b=smoothstep(.66,.69,m);float r=smoothstep(.6,.668,m)*(1.-smoothstep(.668,.71,m));' +
    'float yz=gur(q/3.)*.012;vec3 c=C*(.82+n*.5)+yz;c+=vec3(1.,.55,.24)*l*.055*Y;c=mix(c,vec3(.022,.014,.014),b);c+=V*r*(.13+.42*l*Y);' +
    'float ic=gur(w*9.+n*3.);c+=V*b*.05*smoothstep(.62,.8,ic);gl_FragColor=vec4(c,1.);}');
  /* tanecikler: yalnız zamana bağlı, 0 kor, 1 kar, 2 kum, 3 yağmur, 4 ateş böceği, 5 su, 6 ışık tozu */
  var N = 90, tb = gl.createBuffer(), no = new Float32Array(N); for (var i = 0; i < N; i++) no[i] = i;
  var Q = program(gl, 'attribute float a;uniform float T;uniform vec2 B;uniform float U;uniform float O;uniform float S;varying float g;varying float z;float h(float x){return fract(sin(x*127.1+3.3)*43758.5453);}' +
    'void main(){float r=h(a+.5),s=h(a+7.3),b=h(a+3.1);vec2 q=vec2(s,r);float al=1.,w=2.;' +
    'if(U<.5){float o=T/mix(9.,18.,r)+s;float u=fract(o);float k=a*3.7+floor(o)*11.3;q=vec2(h(k)+sin(u*7.+k)*.02,1.05-u*1.1);al=min(u*8.,1.)*(1.-u)*(.7+.3*sin(T*9.+k));w=mix(2.,5.,b);}' +
    'else if(U<1.5){float u=fract(T*mix(.03,.07,b)+r);q=vec2(fract(s+sin(T*.4+a)*.015+T*.012),u);al=.75;w=mix(3.,8.,b);}' +
    'else if(U<2.5){float u=fract(T*mix(.08,.2,b)+r);q=vec2(u*1.1-.05,s+sin(u*9.+a)*.02);al=.55*sin(u*3.14);w=mix(2.,5.,b);}' +
    'else if(U<3.5){float u=fract(T*mix(.025,.05,b)+r);q=vec2(fract(s+sin(T*.5+a)*.03),u);al=.4;w=mix(2.,6.,b);}' +
    'else if(U<4.5){q=vec2(s+sin(T*.31+a*2.)*.04,r+cos(T*.27+a*3.)*.05);al=pow(.5+.5*sin(T*mix(.7,1.9,b)+a*5.),3.);w=mix(5.,10.,b);if(a>46.)al=0.;}' +
    'else if(U<5.5){float u=fract(T*mix(.02,.05,b)+r);q=vec2(s+sin(T+a)*.008,1.-u);al=.4*sin(u*3.14);w=mix(3.,9.,b);}' +
    'else{float u=fract(T*mix(.015,.03,b)+r);q=vec2(s+sin(T*.3+a)*.03,1.-u);al=.8*sin(u*3.14)*(.6+.4*sin(T*2.+a*4.));w=mix(3.,7.,b);}' +
    'q.y=fract(q.y-S/B.y*mix(.05,.35,b)+2.);g=al;z=b;gl_PointSize=w*O;gl_Position=vec4(q.x*2.-1.,1.-q.y*2.,0,1);}',
    'uniform vec3 V;uniform float U;varying float g;varying float z;void main(){float d=length(gl_PointCoord-.5)*2.;float i=U>4.5&&U<5.5?smoothstep(1.,.85,d)*smoothstep(.6,.85,d):smoothstep(1.,0.,d)*1.3;vec3 c=U<.5?mix(vec3(1.,.42,.14),vec3(1.,.72,.38),z):U<1.5?vec3(.9,.94,1.):V;gl_FragColor=vec4(c*i*g*.75,1.);}');
  var W, H, O, sim = [TEMA.sayfa[0].slice(), TEMA.sayfa[1].slice()], hed = TEMA.sayfa, mx = innerWidth * .6, my = innerHeight * .4, guc = 0, hazir_ = 0;
  dinle.push(function () { boyut(); hazir_ = 0; });
  /* boy, tuvalin ekrandaki gerçek boyudur: pencere boyu alınırsa ışık farenin yanına düşer */
  function boyut() { W = cv.clientWidth || innerWidth; H = cv.clientHeight || innerHeight; O = Math.min(W < 700 ? .6 : .5, Math.sqrt(ZSINIR[V.kal] / W / H)); cv.width = Math.round(W * O); cv.height = Math.round(H * O); gl.viewport(0, 0, cv.width, cv.height); }
  boyut(); addEventListener('resize', boyut);
  /* ana sayfada bir sahne bütün ekranı kaplarken arkadaki çizilmez */
  function ortulu() { return [].some.call(document.querySelectorAll('.kah,.gece'), function (e) { var r = e.getBoundingClientRect(); return r.top <= 0 && r.bottom >= innerHeight; }); }
  var j = is(null, 33, function (s, dt) {
    if (ortulu() || V.kal > 2 && hazir_ > 60) return; hazir_++;
    var u = 1 - Math.exp(-dt * 3.2), k; for (k = 0; k < 3; k++) { sim[0][k] += (hed[0][k] - sim[0][k]) * u; sim[1][k] += (hed[1][k] - sim[1][k]) * u; }
    /* dokunmatikte fener kendiliğinden gezer */
    var gx = F.x, gy = F.y, tz = performance.now() - F.son > 5000; if (dokun || tz && !F.var_) { gx = W * (.5 + .34 * Math.sin(s * .23)); gy = H * (.42 + .26 * Math.sin(s * .31 + 1)); }
    var yk = F.var_ ? 22 : 5; mx += (gx - mx) * (1 - Math.exp(-dt * yk)); my += (gy - my) * (1 - Math.exp(-dt * yk)); guc += (1 - guc) * u;
    gl.useProgram(P.p); gl.bindBuffer(gl.ARRAY_BUFFER, kb); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.disable(gl.BLEND);
    gl.uniform1f(P.u.T, s % 5000); gl.uniform2f(P.u.B, W, H); gl.uniform2f(P.u.M, mx, my); gl.uniform3fv(P.u.C, sim[0]); gl.uniform3fv(P.u.V, sim[1]); gl.uniform1f(P.u.Y, guc); gl.uniform1f(P.u.S, scrollY * .35); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.useProgram(Q.p); gl.bindBuffer(gl.ARRAY_BUFFER, tb); gl.vertexAttribPointer(0, 1, gl.FLOAT, false, 0, 0); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
    gl.uniform1f(Q.u.T, s % 5000); gl.uniform2f(Q.u.B, W, H); gl.uniform1f(Q.u.U, hed[2]); gl.uniform1f(Q.u.O, O * 1.5); gl.uniform1f(Q.u.S, scrollY); gl.uniform3fv(Q.u.V, sim[1]); gl.drawArrays(gl.POINTS, 0, W < 700 ? 42 : N);
  });
  var kb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, kb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  gl.bindBuffer(gl.ARRAY_BUFFER, tb); gl.bufferData(gl.ARRAY_BUFFER, no, gl.STATIC_DRAW);
  cv.classList.add('var');
  cv.addEventListener('webglcontextlost', function () { j.sil(); cv.classList.remove('var'); zem = null; });
  zem = { hedef: function (q) { hed = q; hazir_ = 0; } };
};
 
/* ---------- bölge resminin üstünde yağan, uçuşan: kar, kum, yağmur, ateş böceği, kabarcık ---------- */
V.hava = function (cv, ad) {
  if (!V.acik) return null; var tip = (TEMA[ad] || TEMA.sayfa)[2], c = cv.getContext('2d'), rn = tip === 0 ? '255,140,60' : tip === 1 ? '255,255,255' : TEMA[ad][1].map(function (x) { return Math.round(Math.min(1, x * 1.35 + .12) * 255); }).join(','), n = innerWidth < 700 ? 40 : 80;
  return is(cv, 33, function (t) {
    var w = cv.clientWidth, h = cv.clientHeight; if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } c.clearRect(0, 0, w, h);
    for (var i = 0; i < n; i++) {
      var r = zar(i + .5), s = zar(i + 7.3), b = zar(i + 3.1), x, y, a, u;
      if (tip === 2) { u = (t * ara(.1, .3, b) + r) % 1; x = u * 1.1 - .05; y = s + Math.sin(u * 9 + i) * .02; a = .7 * Math.sin(u * 3.14); c.strokeStyle = 'rgba(' + rn + ',' + a + ')'; c.lineWidth = ara(.8, 2.2, b); c.beginPath(); c.moveTo(x * w, y * h); c.lineTo(x * w - ara(10, 46, b), y * h - 2); c.stroke(); continue; }
      if (tip === 1) { u = (t * ara(.05, .14, b) + r) % 1; x = (s + Math.sin(t * .5 + i) * .02 + t * .02) % 1; y = u; a = .85; u = ara(1, 3.6, b); }
      else if (tip === 3) { u = (t * ara(.03, .07, b) + r) % 1; x = s + Math.sin(t * .5 + i) * .03; y = u; a = .55; u = ara(1, 2.8, b); }
      else if (tip === 4) { x = s + Math.sin(t * .31 + i * 2) * .04; y = r + Math.cos(t * .27 + i * 3) * .05; a = i > 54 ? 0 : Math.pow(.5 + .5 * Math.sin(t * ara(.7, 1.9, b) + i * 5), 3); u = ara(1.4, 2.8, b); if (a > .05) { c.fillStyle = 'rgba(' + rn + ',' + a * .22 + ')'; c.beginPath(); c.arc(x * w, y * h, u * 4, 0, 6.3); c.fill(); } }
      else { u = (t * ara(.02, .06, b) + r) % 1; x = s + Math.sin(t * .6 + i) * .015; y = 1 - u; a = .7 * Math.sin(u * 3.14); u = ara(1, 2.6, b); }
      if (a > .03) { c.fillStyle = 'rgba(' + rn + ',' + a + ')'; c.beginPath(); c.arc(x * w, y * h, u, 0, 6.3); c.fill(); }
    }
  });
};
 
/* ---------- sayfa geçişi: mürekkep basar, sonra çekilir ---------- */
var ge = null;
V.gecis = function (degis, x, y) {
  if (!V.acik || document.hidden) { degis(); return; }
  if (!ge) {
    var cv = document.createElement('canvas'); cv.className = 'gecis'; cv.setAttribute('aria-hidden', 'true'); document.body.appendChild(cv);
    var gl = gl_(cv, { alpha: true, premultipliedAlpha: true, antialias: false }); if (!gl) { cv.remove(); degis(); return; }
    kare(gl); ge = { cv: cv, gl: gl, p: program(gl, 'attribute vec2 a;varying vec2 p;void main(){p=vec2(a.x,1.-a.y);gl_Position=vec4(a*2.-1.,0,1);}', GUR +
      'uniform vec2 B;uniform vec2 M;uniform float K;uniform float Z;varying vec2 p;void main(){vec2 q=p*B;float n=gur(q/130.+Z)*.55+gur(q/48.+Z)*.3+gur(q/17.)*.15;float d=length(q-M)/length(B);float m=K*2.3-d*1.25-n*.95;float a=smoothstep(0.,.025,m);float r=smoothstep(-.05,.0,m)*(1.-smoothstep(0.,.07,m));vec3 c=vec3(.035,.02,.02)*a+vec3(.8,.14,.1)*r*.9;gl_FragColor=vec4(c,max(a,r*.85));}') };
    cv.addEventListener('webglcontextlost', function () { cv.remove(); ge = null; });
  }
  var g = ge, gl2 = g.gl, no = g.no = (g.no || 0) + 1, W = innerWidth, H = innerHeight, bas = performance.now(), degisti = false, z = Math.random() * 40, KAP = 230, AC = 420;
  if (g.bekle) { g.bekle(); } g.bekle = function () { if (!degisti) { degisti = true; g.bekle = null; degis(); } };
  g.cv.width = Math.round(W * .5); g.cv.height = Math.round(H * .5); gl2.viewport(0, 0, g.cv.width, g.cv.height); g.cv.style.display = 'block';
  function ciz(k) { gl2.useProgram(g.p.p); gl2.uniform2f(g.p.u.B, W, H); gl2.uniform2f(g.p.u.M, x == null ? W / 2 : x, y == null ? H / 2 : y); gl2.uniform1f(g.p.u.K, k); gl2.uniform1f(g.p.u.Z, z); gl2.drawArrays(gl2.TRIANGLE_STRIP, 0, 4); }
  var ac0 = 0;
  (function adim(t) {
    if (g.no !== no) return;
    if (!degisti) { var u = (t - bas) / KAP; ciz(sik(u, 0, 1)); if (u >= 1) { g.bekle(); ac0 = 0; } requestAnimationFrame(adim); return; }
    if (!ac0) ac0 = t; var v = (t - ac0) / AC; ciz(1 - v * v); if (v < 1) requestAnimationFrame(adim); else g.cv.style.display = 'none';
  })(bas);
  setTimeout(function () { if (g.no === no && g.bekle) g.bekle(); }, KAP + 250); /* çizim durursa sayfa yine de açılır */
};
 
/* ---------- hareketli canlı: yürür, tutup çevrilir ---------- */
var tab = {};
function tabaka(u, f) { var q = tab[u]; if (!q) { q = tab[u] = { i: new Image(), b: [] }; q.i.onload = function () { q.tamam = true; q.b.forEach(function (x) { x(q.i); }); q.b = []; }; q.i.src = u; } if (q.tamam) f(q.i); else q.b.push(f); }
/* q: [dosya, sıra, x, y, en, boy, yürür mü], kareler 400'lük resimden kesilmiştir */
V.kukla = function (cv, q, o) {
  o = o || {}; var bitti = false, i_ = null, resim = null, a = 0, hiz = 0, tut = null, faz = 0, c = cv.getContext('2d'), son = -1, H = window.HAREKET;
  tabaka('img/h' + q[0] + '.webp', function (i) { if (bitti) return; resim = i; ciz(o.kare || 0); cv.classList.add('hazir'); if (o.hazir) o.hazir(); if (V.acik) i_ = is(cv, 1000 / 30, adim); });
  function ciz(n) {
    if (!resim || n === son && cv.width) return; son = n; var y = sik(devicePixelRatio || 1, 1, 2), b = Math.round((cv.clientWidth || 200) * y); if (cv.width !== b) { cv.width = cv.height = b; }
    var k = b / 400, no = q[1] * 36 + n, s = H.sutun, hu = H.h[q[0]]; c.clearRect(0, 0, b, b); c.imageSmoothingQuality = 'high';
    c.drawImage(resim, no % s * hu[0], Math.floor(no / s) * hu[1], q[4] * hu[2], q[5] * hu[2], q[2] * k, q[3] * k, q[4] * k, q[5] * k);
  }
  function kare_() {
    var d = ((Math.round(a) % 24) + 24) % 24; if (tut || Math.abs(hiz) > .4 || d) return 12 + d;
    if (q[6]) return Math.floor(faz) % 12; var p = Math.floor(faz * .8) % 22; return p > 11 ? 22 - p : p;
  }
  function adim(s, dt) {
    faz += dt * 10.2; if (!tut) { if (Math.abs(hiz) > .4) { a += hiz * dt; hiz *= Math.exp(-dt * 1.6); } else { hiz = 0; var h = Math.round(a / 24) * 24; if (Math.abs(a - h) > .5) a += Math.sign(h - a) * Math.min(Math.abs(h - a), dt * 14); else a = h; } }
    ciz(kare_());
  }
  if (o.cevir) {
    var e = o.cevir, sx = 0, st = 0;
    e.addEventListener('pointerdown', function (v) { if (v.button) return; tut = true; sx = v.clientX; st = performance.now(); hiz = 0; try { e.setPointerCapture(v.pointerId); } catch (x) { /* */ } });
    e.addEventListener('pointermove', function (v) { if (!tut) return; var d = (v.clientX - sx) / 13, n = performance.now(); a += d; hiz = hiz * .5 + d / Math.max(.008, (n - st) / 1000) * .5; st = n; sx = v.clientX; hiz = sik(hiz, -60, 60); if (!V.acik) ciz(kare_()); });
    ['pointerup', 'pointercancel'].forEach(function (n) { e.addEventListener(n, function () { if (tut && performance.now() - st > 90) hiz = 0; tut = null; }); });
    e.addEventListener('keydown', function (v) { var d = { ArrowLeft: -1, ArrowRight: 1 }[v.key]; if (d) { v.preventDefault(); a += d; hiz = 0; tut = true; clearTimeout(e.kt); e.kt = setTimeout(function () { tut = null; }, 1200); ciz(kare_()); } });
  }
  return { sil: function () { bitti = true; if (i_) i_.sil(); } };
};
 
/* ---------- kıvılcım ve mürekkep damlası: tek seferlik ---------- */
var kv = null;
V.kivilcim = function (x, y, n, renk) {
  if (!V.acik) return; if (!kv) { kv = { cv: document.createElement('canvas'), L: [] }; kv.cv.className = 'kivilcim'; kv.cv.setAttribute('aria-hidden', 'true'); document.body.appendChild(kv.cv); kv.c = kv.cv.getContext('2d'); }
  for (var i = 0; i < n; i++) { var a = Math.random() * 6.28, h = 60 + Math.random() * 190; kv.L.push([x, y, Math.cos(a) * h, Math.sin(a) * h - 90, 0, .4 + Math.random() * .5, 1 + Math.random() * 2.2, renk || '255,150,60']); }
  if (kv.is && !kv.is.bitti) return; kv.cv.width = innerWidth; kv.cv.height = innerHeight; kv.cv.style.display = 'block';
  kv.is = is(null, 0, function (s, dt) {
    var c = kv.c; c.clearRect(0, 0, kv.cv.width, kv.cv.height); c.globalCompositeOperation = 'lighter'; kv.L = kv.L.filter(function (q) { q[4] += dt; return q[4] < q[5]; });
    kv.L.forEach(function (q) { q[3] += 420 * dt; q[0] += q[2] * dt; q[1] += q[3] * dt; var u = 1 - q[4] / q[5]; c.strokeStyle = 'rgba(' + q[7] + ',' + u + ')'; c.lineWidth = q[6] * u + .4; c.beginPath(); c.moveTo(q[0], q[1]); c.lineTo(q[0] - q[2] * .035, q[1] - q[3] * .035); c.stroke(); });
    if (!kv.L.length) { kv.is.sil(); kv.cv.style.display = 'none'; }
  });
};
V.fare = F;
/* ---------- farenin ışığı: tam imlecin altında durur, yalnız yer değiştirir, yeniden boyanmaz ---------- */
if (V.acik && !dokun) (function () {
  var e = document.createElement('i'), b = 0; e.id = 'fener'; e.setAttribute('aria-hidden', 'true'); document.body.insertBefore(e, document.body.firstChild);
  function koy() { b = 0; e.style.transform = 'translate3d(' + F.x + 'px,' + F.y + 'px,0)'; e.className = F.var_ ? 'var' : ''; }
  function iste() { if (!b) b = requestAnimationFrame(koy); }
  addEventListener('pointermove', iste, { passive: true }); document.documentElement.addEventListener('pointerleave', iste);
})();
V.degistir = function (ac) { V.acik = ac; try { localStorage.setItem('blotwood-efekt', ac ? '1' : '0'); } catch (e) { /* */ } location.reload(); };
})();
 