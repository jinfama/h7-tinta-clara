// Tramado de fotos en canvas: convierte una foto diminuta en gris en la trama
// del sitio (puntos, líneas o texto). Lee los colores de los tokens en el
// momento, así que sirve en los tres modos, y la linterna ámbar la recorre.
// La trama se desvanece bajo el rótulo de la tarjeta (.flip-text), de modo que
// el nombre se lee siempre y la foto no queda cortada por una placa.
// Motor original: laboratorio de tarjetas (Fable, 2026-09).
(function () {
  var raiz = document.documentElement;
  var RAMPA = ' .:-=+*#%@';

  function colores() {
    var cs = getComputedStyle(raiz);
    return { tinta: cs.getPropertyValue('--muted').trim(), lente: cs.getPropertyValue('--lente').trim() };
  }
  function esOscuro() { return raiz.getAttribute('data-theme') === 'dark' || raiz.getAttribute('data-skin') === 'arcade'; }

  function Trama(c) {
    this.c = c;
    this.ctx = c.getContext('2d');
    this.modo = c.dataset.modo || 'puntos';
    this.paso = parseFloat(c.dataset.paso || '1');
    this.corte = parseFloat(c.dataset.corte || '0.5');
    this.cortex = parseFloat(c.dataset.cortex || '0.5');
    this.zoom = parseFloat(c.dataset.zoom || '1');
    this.foco = null;
    this.lista = false;
    this.rotulo = c.parentElement.querySelector('.flip-text');
    var self = this;
    this.img = new Image();
    this.img.onload = function () { self.lista = true; self.muestrea(); self.pinta(); };
    this.img.src = c.dataset.src;
    // Para afinar recorte y paso desde la consola: cambiar data-* y lanzar 'retrama'
    c.addEventListener('retrama', function () {
      self.modo = c.dataset.modo || 'puntos'; self.paso = parseFloat(c.dataset.paso || '1');
      self.corte = parseFloat(c.dataset.corte || '0.5'); self.cortex = parseFloat(c.dataset.cortex || '0.5');
      self.zoom = parseFloat(c.dataset.zoom || '1'); self.muestrea(); self.pinta();
    });
    if (window.ResizeObserver) {
      new ResizeObserver(function () { self.muestrea(); self.pinta(); }).observe(c.parentElement);
    }
    var zona = c.closest('.flip-card') || c.closest('.lab-card') || c.parentElement;
    if (matchMedia('(hover: hover)').matches) {
      zona.addEventListener('mousemove', function (e) {
        var r = c.getBoundingClientRect();
        self.foco = { x: e.clientX - r.left, y: e.clientY - r.top };
        self.pide();
      });
      zona.addEventListener('mouseleave', function () { self.foco = null; self.pide(); });
    }
  }

  Trama.prototype.pide = function () {
    var s = this;
    if (s.p) return;
    s.p = requestAnimationFrame(function () { s.p = null; s.pinta(); });
  };

  Trama.prototype.rejilla = function () {
    var k = this.paso;
    if (this.modo === 'texto') return { px: 7.2 * k, py: 11 * k };
    if (this.modo === 'lineas') return { px: 2.4 * k, py: 4.6 * k };
    return { px: 5.2 * k, py: 5.2 * k };
  };

  Trama.prototype.muestrea = function () {
    if (!this.lista) return;
    var W = this.c.clientWidth, H = this.c.clientHeight;
    if (!W || !H) return;
    var p = this.rejilla(), cols = Math.ceil(W / p.px), filas = Math.ceil(H / p.py);
    var off = document.createElement('canvas');
    off.width = cols; off.height = filas;
    var o = off.getContext('2d');
    o.imageSmoothingEnabled = true;
    o.imageSmoothingQuality = 'high';
    // recorte central que respeta la proporción de la tarjeta
    var iw = this.img.width, ih = this.img.height, ia = iw / ih, ca = W / H;
    var sx = 0, sy = 0, sw = iw, sh = ih;
    if (ia > ca) { sw = ih * ca; } else { sh = iw / ca; }
    sw /= this.zoom; sh /= this.zoom;                 // acercarse al motivo
    sx = (iw - sw) * this.cortex; sy = (ih - sh) * this.corte;
    o.drawImage(this.img, sx, sy, sw, sh, 0, 0, cols, filas);
    var datos = o.getImageData(0, 0, cols, filas).data;
    var luz = new Float32Array(cols * filas);
    for (var i = 0; i < cols * filas; i++) luz[i] = datos[i * 4] / 255;
    this.luz = luz; this.cols = cols; this.filas = filas; this.W = W; this.H = H;
  };

  Trama.prototype.pinta = function () {
    if (!this.lista || !this.luz) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var W = this.W, H = this.H, cols = this.cols, filas = this.filas;
    this.c.width = Math.round(W * dpr);
    this.c.height = Math.round(H * dpr);
    var ctx = this.ctx;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    var t = colores(), oscuro = esOscuro(), p = this.rejilla(), f = this.foco;
    var R = Math.min(W, H) * 0.3, modo = this.modo;
    var rw = 0, rh = 0, M = Math.max(24, W * 0.1);     // caja del rótulo y margen del desvanecido
    if (this.rotulo) {
      var rr = this.rotulo.getBoundingClientRect(), cr = this.c.getBoundingClientRect();
      rw = rr.right - cr.left; rh = rr.bottom - cr.top;
    }
    if (modo === 'texto') {
      ctx.font = (p.py * 0.98) + 'px "IBM Plex Mono", monospace';
      ctx.textBaseline = 'top';
    }
    ctx.globalAlpha = modo === 'texto' ? 0.9 : 0.86;
    for (var j = 0; j < filas; j++) {
      for (var i = 0; i < cols; i++) {
        var l = this.luz[j * cols + i], v = oscuro ? l : 1 - l;
        v = Math.min(1, Math.max(0, (v - 0.06) / 0.92));
        var x = i * p.px, y = j * p.py;
        if (rw) {
          var dx = Math.max(0, x + p.px / 2 - rw), dy = Math.max(0, y + p.py / 2 - rh);
          var k = Math.min(1, Math.hypot(dx, dy) / M);
          if (k <= 0) continue;
          v *= k * k;
        }
        var dentro = f && Math.hypot(x + p.px / 2 - f.x, y + p.py / 2 - f.y) < R;
        ctx.fillStyle = dentro ? t.lente : t.tinta;
        if (modo === 'puntos') {
          var r = Math.sqrt(v) * p.px * 0.56;
          if (r < 0.28) continue;
          ctx.beginPath(); ctx.arc(x + p.px / 2, y + p.py / 2, r, 0, 6.2832); ctx.fill();
        } else if (modo === 'lineas') {
          var h = v * p.py * 0.9;
          if (h < 0.25) continue;
          ctx.fillRect(x, y + (p.py - h) / 2, p.px + 0.35, h);
        } else {
          var ch = RAMPA[Math.round(v * (RAMPA.length - 1))];
          if (ch === ' ') continue;
          ctx.fillText(ch, x, y);
        }
      }
    }
    ctx.globalAlpha = 1;
  };

  var tramas = [].map.call(document.querySelectorAll('canvas.trama'), function (c) { return new Trama(c); });
  if (tramas.length) {
    new MutationObserver(function () { tramas.forEach(function (t) { t.pinta(); }); })
      .observe(raiz, { attributes: true, attributeFilter: ['data-theme', 'data-skin'] });
  }
})();
