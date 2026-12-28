/* Fondo de Datos y Data Explorers: gráficas pequeñas que se unen con líneas y responden al cursor. En 8 bits, hechas de píxeles y en color.
   Viene de la versión 5 (Juan, 28-dic-2026: «efectos de pasar ratón como la vieja, de gráficas y líneas conectándose»).
   Detrás del texto casi no se ve (Juan, 28-dic-2026: «mucho más difuminado, que casi no se vea»). Las gráficas son un adorno: no llevan cifras, y los únicos números son años. Lo carga js/minima.js solo con ratón y sin «menos movimiento». */
window.Fondo = (function () {
  'use strict';
  var raiz = document.documentElement, azar = Math.random, UNE = 170, ALCANCE = 230, TRAS = .07, TRAS_CURSOR = .1;
  var conAnios = document.body.dataset.fondo === 'cifras';
  var c, x, W, H, g = [], ondas = [], puesto = false, giro = 0, tinta = '0,0,0', letra = 'sans-serif', col = 460, bits = false, pal = [];
  var raton = { x: 0, y: 0, dentro: false };

  function rgba(a) { return 'rgba(' + tinta + ',' + Math.max(0, Math.min(1, a)).toFixed(3) + ')'; }
  function pixel(px, py, t, a, color) { x.globalAlpha = Math.max(0, Math.min(1, a)); x.fillStyle = color; x.fillRect(Math.round(px), Math.round(py), t, t); }
  function colores() {
    tinta = raiz.dataset.theme === 'dark' ? '244,244,244' : '10,10,10';
    var e = getComputedStyle(raiz);
    bits = raiz.dataset.estilo === 'bits';
    letra = bits ? e.getPropertyValue('--serif') : getComputedStyle(document.body).fontFamily;
    pal = ['--enlace', '--sol', '--verde', '--suave'].map(function (v) { return e.getPropertyValue(v).trim(); });
  }
  /* Detrás de la columna de lectura casi no se ve; en los márgenes, entero */
  function calma(px) {
    var d = Math.abs(px - W / 2) - col;
    return d >= 60 ? 1 : d <= 0 ? TRAS : TRAS + (1 - TRAS) * d / 60;
  }
  function linea(x1, y1, x2, y2, a, color) {
    if (bits) {                                        /* línea de puntos, sobre una cuadrícula de 3 */
      for (var n = Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 10), i = 1; i < n; i++) pixel(Math.round((x1 + (x2 - x1) * i / n) / 3) * 3, Math.round((y1 + (y2 - y1) * i / n) / 3) * 3, 3, a, color);
      return;
    }
    x.strokeStyle = rgba(a); x.lineWidth = 1;
    x.beginPath(); x.moveTo(x1, y1); x.lineTo(x2, y2); x.stroke();
  }
  function forma(n) { var s = []; while (n--) s.push(.12 + azar() * .88); return s; }
  /* La mitad nace en los márgenes, si los hay, donde se ve entera; el resto, detrás del texto, solo asoma al acercar el cursor */
  function sitio(i) {
    var m = W / 2 - col;
    return m < 90 || i % 2 ? azar() * W : azar() < .5 ? azar() * m : W - azar() * m;
  }
  /* tipo: 0 año (Datos) o punto (Data Explorers), 1 barras, 2 línea */
  function siembra() {
    var n = Math.max(18, Math.min(90, Math.round(W * H / 17000))), i, tipo;
    g = [];
    for (i = 0; i < n; i++) {
      tipo = i % 5 < 2 ? 0 : i % 5 === 3 ? 1 : i % 5 === 2 && conAnios ? 0 : 2;   /* 5 y 3 no tienen divisores comunes: hay de todo en todas partes */
      g.push({ x: sitio(i), y: azar() * H, vx: (azar() - .5) * .3, vy: (azar() - .5) * .3, tipo: tipo, c: i % 4,
        v: 1750 + (azar() * 275 | 0), tam: 10.5 + azar() * 4, d: forma(tipo === 1 ? 6 : 10), m: forma(tipo === 1 ? 6 : 10), tic: 0 });
    }
  }
  function medida() {
    var z = Math.min(devicePixelRatio || 1, 2), k = document.querySelector('main .caja'), antes = W + '/' + col;
    W = innerWidth; H = innerHeight;
    c.width = Math.round(W * z); c.height = Math.round(H * z); x.setTransform(z, 0, 0, z, 0, 0);
    col = k ? k.clientWidth / 2 - 20 : 460;
    if (antes !== W + '/' + col || !g.length) siembra();
  }
  function mueve(a) {
    a.x += a.vx; a.y += a.vy; a.vx *= .992; a.vy *= .992;
    if (Math.abs(a.vx) + Math.abs(a.vy) < .1) { a.vx += (azar() - .5) * .07; a.vy += (azar() - .5) * .07; }
    if (a.x < -40) a.x = W + 40; else if (a.x > W + 40) a.x = -40;
    if (a.y < -30) a.y = H + 30; else if (a.y > H + 30) a.y = -30;
  }
  function grafica(a, alfa, cerca) {
    var k, n = a.d.length, w = (a.tipo === 1 ? 40 : 56) * (1 + cerca * .5), h = 24 * (1 + cerca * .5), x0 = a.x - w / 2, y0 = a.y + h / 2, px, py;
    for (k = 0; k < n; k++) a.d[k] += (a.m[k] - a.d[k]) * .12;
    if (bits) { bloques(a, alfa, cerca > .5 ? 6 : 5); return; }
    x.strokeStyle = rgba(alfa * .6); x.lineWidth = 1;
    x.beginPath(); x.moveTo(x0 - 3, y0 - h - 2); x.lineTo(x0 - 3, y0 + 2); x.lineTo(x0 + w + 2, y0 + 2); x.stroke();
    x.fillStyle = rgba(alfa);
    if (a.tipo === 1) {
      for (k = 0; k < n; k++) x.fillRect(x0 + k * w / n + 1, y0 - a.d[k] * h, w / n - 2, a.d[k] * h);
      return;
    }
    x.strokeStyle = rgba(alfa * 1.25); x.lineWidth = 1.5 + cerca * .7; x.beginPath();
    for (k = 0; k < n; k++) { px = x0 + k * w / (n - 1); py = y0 - a.d[k] * h; if (k) x.lineTo(px, py); else x.moveTo(px, py); }
    x.stroke();
    x.beginPath(); x.arc(px, py, 2 + cerca * 1.5, 0, 6.2832); x.fill();
  }
  /* La misma gráfica en bloques: barras apiladas o una línea en escalera, con su eje */
  function bloques(a, alfa, t) {
    var n = a.d.length, paso = a.tipo === 1 ? 2 : 1, ancho = n * paso, x0 = Math.round(a.x - ancho * t / 2), y0 = Math.round(a.y + 3 * t), k, i, alto, antes, color = pal[a.c];
    for (k = -1; k <= ancho; k++) pixel(x0 + k * t, y0, t - 1, alfa * .55, color);
    for (k = 0; k < n; k++) {
      alto = Math.round(a.d[k] * 6);
      i = a.tipo === 1 ? 1 : !k || alto === antes ? alto : antes + (alto > antes ? 1 : -1);
      for (antes = Math.max(i, alto), i = Math.min(i, alto); i <= antes; i++) pixel(x0 + k * paso * t, y0 - i * t, t - 1, alfa, color);
      antes = alto;
    }
  }
  function pinta(ahora) {
    var i, j, a, b, d, ka, cerca, alfa, o;
    x.globalAlpha = 1; x.clearRect(0, 0, W, H);
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
    for (i = 0; i < g.length; i++) {
      a = g[i]; mueve(a); ka = calma(a.x); cerca = 0;
      for (j = i + 1; j < g.length; j++) {
        b = g[j]; d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < 64 && d > 1) { d = (64 - d) / d * .0006; a.vx += (a.x - b.x) * d; a.vy += (a.y - b.y) * d; b.vx -= (a.x - b.x) * d; b.vy -= (a.y - b.y) * d; d = Math.hypot(a.x - b.x, a.y - b.y); }   /* que no se monten */
        if (d < UNE) linea(a.x, a.y, b.x, b.y, (1 - d / UNE) * .34 * Math.min(ka, calma(b.x)), pal[a.c]);
      }
      if (raton.dentro) {
        d = Math.hypot(a.x - raton.x, a.y - raton.y);
        if (d < ALCANCE) { cerca = 1 - d / ALCANCE; linea(a.x, a.y, raton.x, raton.y, cerca * .7 * Math.max(TRAS_CURSOR, ka), pal[a.c]); }
      }
      if (cerca && ahora > a.tic) {                    /* cerca del cursor corren los años y se redibujan las gráficas */
        a.tic = ahora + 70 + (1 - cerca) * 260;
        if (a.tipo) a.m = forma(a.m.length); else a.v = a.v >= 2025 ? 1750 : a.v + 1;
      }
      alfa = (bits ? .55 : .4) * ka + cerca * .55 * Math.max(TRAS_CURSOR, ka);
      if (a.tipo) grafica(a, alfa, cerca);
      else if (bits) {
        if (conAnios) { x.globalAlpha = Math.min(1, alfa); x.fillStyle = pal[a.c]; x.font = (cerca > .5 ? 13 : 10) + 'px ' + letra; x.fillText(a.v, Math.round(a.x), Math.round(a.y)); }
        else pixel(a.x - 4, a.y - 4, cerca > .5 ? 12 : 8, alfa, pal[a.c]);
      } else if (conAnios) {
        x.font = (cerca ? 600 : 400) + ' ' + (a.tam + cerca * 5).toFixed(1) + 'px ' + letra;
        x.fillStyle = rgba(alfa + .06 * ka); x.fillText(a.v, a.x, a.y);
      } else { x.fillStyle = rgba(alfa + .1 * ka); x.beginPath(); x.arc(a.x, a.y, 2.2 + cerca * 2.4, 0, 6.2832); x.fill(); }
    }
    for (i = ondas.length; i--;) {
      o = ondas[i]; o.r += 7; o.a *= .94;
      x.strokeStyle = rgba(o.a); x.lineWidth = 1.5; x.beginPath(); x.arc(o.x, o.y, o.r, 0, 6.2832); x.stroke();
      if (o.a < .02) ondas.splice(i, 1);
    }
    giro = puesto ? requestAnimationFrame(pinta) : 0;
  }
  function sigue(e) { if (e.pointerType === 'mouse') { raton.x = e.clientX; raton.y = e.clientY; raton.dentro = true; } }
  function sale() { raton.dentro = false; }
  /* Al pulsar, una onda empuja lo que hay alrededor */
  function empuja(e) {
    if (e.pointerType !== 'mouse') return;
    if (!bits) ondas.push({ x: e.clientX, y: e.clientY, r: 6, a: .5 });     /* en 8 bits ya estalla js/bits.js */
    g.forEach(function (a) {
      var dx = a.x - e.clientX, dy = a.y - e.clientY, d = Math.hypot(dx, dy), f = (1 - d / 280) * 4.5;
      if (d < 280 && d > 1) { a.vx += dx / d * f; a.vy += dy / d * f; if (a.tipo) a.m = forma(a.m.length); }
    });
  }
  return {
    pon: function () {
      if (puesto) { colores(); medida(); return; }     /* al pasar de una versión a otra */
      puesto = true;
      c = document.createElement('canvas'); c.id = 'fondo'; c.setAttribute('aria-hidden', 'true');
      document.body.prepend(c); x = c.getContext('2d');
      colores(); medida();
      addEventListener('resize', medida); addEventListener('pointermove', sigue, { passive: true });
      addEventListener('pointerdown', empuja, { passive: true }); raiz.addEventListener('pointerleave', sale);
      giro = requestAnimationFrame(pinta);
    },
    quita: function () {
      if (!puesto) return;
      puesto = false; cancelAnimationFrame(giro); c.remove(); ondas = []; raton.dentro = false;
      removeEventListener('resize', medida); removeEventListener('pointermove', sigue);
      removeEventListener('pointerdown', empuja); raiz.removeEventListener('pointerleave', sale);
    },
    colores: function () { if (puesto) colores(); }
  };
})();
