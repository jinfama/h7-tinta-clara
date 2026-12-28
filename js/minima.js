/* Idioma, día y noche, modo de 8 bits, menú del móvil, vistas de Publicaciones y efectos de los libros. */
(function () {
  'use strict';
  var raiz = document.documentElement, BITS = document.currentScript.dataset.bits;
  function $(s) { return document.querySelector(s); }
  function todos(s) { return [].slice.call(document.querySelectorAll(s)); }
  function guarda(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* navegación privada */ } }
  function enBits() { return raiz.dataset.estilo === 'bits'; }
  function rotulo(b, s) { b.setAttribute('aria-label', s); b.title = s; }
  function rotulos() {
    var es = raiz.lang !== 'en';
    $('#langBtn').textContent = es ? 'EN' : 'ES';
    rotulo($('#langBtn'), es ? 'Read in English' : 'Leer en español');
    rotulo($('#temaBtn'), es ? 'Cambiar entre día y noche' : 'Switch between day and night');
    rotulo($('#bitsBtn'), enBits() ? (es ? 'Volver a la versión sencilla' : 'Back to the simple version') : (es ? 'Ver en 8 bits' : 'See it in 8 bits'));
    $('#bitsBtn').setAttribute('aria-pressed', enBits());
  }
  function efectos() {
    if (!enBits()) { if (window.Bits) window.Bits.quita(); return; }
    if (window.Bits) { window.Bits.pon(); return; }
    var s = document.createElement('script');
    s.src = BITS; s.onload = function () { if (enBits()) window.Bits.pon(); };
    document.body.appendChild(s);
  }
  $('#langBtn').addEventListener('click', function () { raiz.lang = raiz.lang === 'en' ? 'es' : 'en'; guarda('lang', raiz.lang); rotulos(); });
  $('#temaBtn').addEventListener('click', function () {
    raiz.dataset.theme = raiz.dataset.theme === 'dark' ? 'light' : 'dark'; guarda('viva-tema', raiz.dataset.theme);
    if (window.Bits) window.Bits.colores();
  });
  $('#bitsBtn').addEventListener('click', function () {
    if (enBits()) delete raiz.dataset.estilo; else raiz.dataset.estilo = 'bits';
    guarda('estilo', enBits() ? 'bits' : 'sencillo'); rotulos(); efectos();
  });
  $('#menuBtn').addEventListener('click', function () { this.setAttribute('aria-expanded', $('.menu').classList.toggle('abierto')); });
  var botones = todos('.vistas button');
  function ver(v) {
    botones.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.v === v); });
    todos('[data-vista]').forEach(function (l) { l.hidden = l.dataset.vista !== v; });
  }
  botones.forEach(function (b) { b.addEventListener('click', function () { ver(b.dataset.v); history.replaceState(null, '', '#' + b.dataset.v); }); });
  if (botones.some(function (b) { return '#' + b.dataset.v === location.hash; })) ver(location.hash.slice(1));

  /* Libros: la cubierta se inclina hacia el cursor, con un brillo que lo sigue */
  todos('.cubierta').forEach(function (c) {
    var t = c.querySelector('.tomo');
    c.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      var r = c.getBoundingClientRect(), x = Math.min(1, (e.clientX - r.left) / t.offsetWidth), y = (e.clientY - r.top) / r.height;
      t.style.setProperty('--ry', (x - .5) * 26 + 'deg'); t.style.setProperty('--rx', (.5 - y) * 18 + 'deg');
      t.style.setProperty('--bx', x * 100 + '%'); t.style.setProperty('--by', y * 100 + '%');
    });
  });
  /* Sin cursor (móvil), cada imagen toma color al pasar por el centro de la pantalla */
  if (matchMedia('(hover: none)').matches && window.IntersectionObserver) {
    var ojo = new IntersectionObserver(function (l) { l.forEach(function (i) { i.target.classList.toggle('vivo', i.isIntersecting); }); }, { rootMargin: '-38% 0px -38% 0px' });
    todos('.tomo img, .foto img').forEach(function (i) { ojo.observe(i); });
  }
  document.addEventListener('touchstart', function () { /* el iPhone solo marca lo pulsado si la página escucha el toque */ }, { passive: true });
  rotulos(); efectos();
})();
