/* Modo de 8 bits: lluvia de píxeles, rastro del cursor, estallido al pulsar y título que se descifra.
   Lo carga js/minima.js la primera vez que se enciende. Con «menos movimiento» en el sistema, solo queda el estilo. */
window.Bits = (function () {
  'use strict';
  var raiz = document.documentElement, azar = Math.random, G = 12;
  var quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var c, x, W, H, col = 0, est = [], rastro = [], part = [], pal = [], puesto = false, giro = 0, ux = null, uy = null, k = 0;

  function colores() {
    var e = getComputedStyle(raiz);
    pal = ['--enlace', '--sol', '--verde', '--suave'].map(function (v) { return e.getPropertyValue(v).trim(); });
  }
  function medida() {
    W = c.width = innerWidth; H = c.height = innerHeight;
    /* Datos y Data Explorers: el rastro casi no se ve al cruzar la columna de texto, como las gráficas de js/fondo.js */
    col = document.body.dataset.fondo ? document.querySelector('main .caja').clientWidth / 2 - 20 : 0;
    est = [];
    for (var i = Math.round(W * H / 15000); i--;) est.push({ x: azar() * W, y: azar() * H, n: i % 3, f: azar() * 6.3 });
  }
  function cuadro(px, py, t, color, a) { x.globalAlpha = a; x.fillStyle = color; x.fillRect(px, py, t, t); }
  function pinta(t) {
    var i, e;
    x.clearRect(0, 0, W, H);
    for (i = 0; i < est.length; i++) {
      e = est[i];
      e.y += [.12, .26, .5][e.n];
      if (e.y > H + 4) { e.y = -4; e.x = azar() * W; }
      cuadro(Math.round(e.x), Math.round(e.y), e.n + 2, pal[[2, 3, 0][e.n]], Math.max(0, .34 + .26 * Math.sin(t * .003 + e.f)));
    }
    for (i = rastro.length; i--;) {
      e = rastro[i]; e.l -= .025;
      if (e.l <= 0) rastro.splice(i, 1); else cuadro(e.x * G + 1, e.y * G + 1, G - 2, pal[e.c], e.l * (Math.abs(e.x * G - W / 2) < col ? .1 : .6));
    }
    for (i = part.length; i--;) {
      e = part[i]; e.x += e.vx; e.y += e.vy; e.vy += .28; e.l -= .018;
      if (e.l <= 0 || e.y > H) part.splice(i, 1); else cuadro(Math.round(e.x / 6) * 6, Math.round(e.y / 6) * 6, 6, pal[e.c], e.l);
    }
    giro = puesto ? requestAnimationFrame(pinta) : 0;
  }
  function mueve(e) {
    if (e.pointerType !== 'mouse') return;
    var a = Math.floor(e.clientX / G), b = Math.floor(e.clientY / G), i, n;
    if (ux !== null) {
      n = Math.min(40, Math.max(Math.abs(a - ux), Math.abs(b - uy)));
      for (i = 1; i <= n; i++) rastro.push({ x: Math.round(ux + (a - ux) * i / n), y: Math.round(uy + (b - uy) * i / n), l: 1, c: k++ % 4 });
      if (rastro.length > 300) rastro.splice(0, rastro.length - 300);
    }
    ux = a; uy = b;
  }
  function estalla(e) {
    for (var i = 0; i < 30; i++) {
      var g = azar() * 6.3, v = 2 + azar() * 6;
      part.push({ x: e.clientX, y: e.clientY, vx: Math.cos(g) * v, vy: Math.sin(g) * v - 3, l: 1, c: i % 4 });
    }
  }

  /* El título se descifra. Solo se tocan los nodos de texto, y el nombre accesible no cambia. */
  function descifra() {
    var h = document.querySelector('h1'), nodos = [], w, n = 0, SIG = '01<>#/*+=%';
    if (!h || h.dataset.gira) return;
    h.dataset.gira = '1';
    w = document.createTreeWalker(h, NodeFilter.SHOW_TEXT);
    while (w.nextNode()) nodos.push([w.currentNode, w.currentNode.data]);
    h.setAttribute('aria-label', h.innerText);
    var id = setInterval(function () {
      n += .7;
      var fin = true;
      nodos.forEach(function (q) {
        q[0].data = q[1].split('').map(function (l, i) { return i < n || /[\s-\u2011]/.test(l) ? l : SIG[azar() * SIG.length | 0]; }).join('');
        if (n < q[1].length) fin = false;
      });
      if (fin) { clearInterval(id); h.removeAttribute('aria-label'); delete h.dataset.gira; }
    }, 38);
  }

  return {
    pon: function () {
      if (quieto || puesto) return;
      puesto = true;
      c = document.createElement('canvas'); c.id = 'campo'; c.setAttribute('aria-hidden', 'true');
      document.body.prepend(c); x = c.getContext('2d');
      colores(); medida(); descifra();
      addEventListener('resize', medida); addEventListener('pointermove', mueve, { passive: true }); addEventListener('pointerdown', estalla, { passive: true });
      giro = requestAnimationFrame(pinta);
    },
    quita: function () {
      if (!puesto) return;
      puesto = false; cancelAnimationFrame(giro); c.remove(); rastro = []; part = []; ux = null;
      removeEventListener('resize', medida); removeEventListener('pointermove', mueve); removeEventListener('pointerdown', estalla);
    },
    colores: function () { if (puesto) colores(); }
  };
})();
