// ===== Idioma =====
const html = document.documentElement;
const langBtn = document.getElementById('langToggle');
if (langBtn) {
  langBtn.addEventListener('click', () => {
    const next = html.getAttribute('lang') === 'es' ? 'en' : 'es';
    html.setAttribute('lang', next);
    langBtn.textContent = next === 'es' ? 'EN' : 'ES';
    try { localStorage.setItem('lang', next); } catch (e) {}
    if (window.actualizaPiel) window.actualizaPiel();
  });
  try {
    const saved = localStorage.getItem('lang');
    if (saved && saved !== html.getAttribute('lang')) { html.setAttribute('lang', saved); langBtn.textContent = saved === 'es' ? 'EN' : 'ES'; }
  } catch (e) {}
}

// ===== Tema (oscuro por defecto; el <head> ya aplica el guardado) =====
const themeBtn = document.getElementById('themeToggle');
if (themeBtn) {
  themeBtn.addEventListener('click', () => {
    const oscuro = html.getAttribute('data-theme') === 'dark';
    if (oscuro) html.removeAttribute('data-theme'); else html.setAttribute('data-theme', 'dark');
    try { localStorage.setItem('theme', oscuro ? 'light' : 'dark'); } catch (e) {}
  });
}

// ===== Pestañas de publicaciones =====
document.querySelectorAll('.pub-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.pub-tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.pub-section').forEach(s => s.classList.remove('active'));
    tab.classList.add('active');
    document.getElementById(tab.dataset.target).classList.add('active');
  });
});

// ===== Flip cards: soporte táctil =====
document.querySelectorAll('.flip-card:not(.fija)').forEach(card => {
  card.addEventListener('click', e => {
    if ('ontouchstart' in window) {
      if (!card.classList.contains('flipped')) {
        e.preventDefault();
        document.querySelectorAll('.flip-card.flipped').forEach(c => c.classList.remove('flipped'));
        card.classList.add('flipped');
      }
    }
  });
});

// ===== Revelado al hacer scroll =====
const fadeObserver = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('visible'); fadeObserver.unobserve(e.target); }
  });
}, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });
document.querySelectorAll(
  '.bio-text, .pub-item, .book-card, .dataset-item, .news-item, .teaching-list li, .flip-card, .resource-card'
).forEach(el => { el.classList.add('fade-in'); fadeObserver.observe(el); });

// ===== Nav móvil =====
const hamburger = document.getElementById('hamburger');
const navLinks = document.getElementById('navLinks');
if (hamburger && navLinks) {
  hamburger.addEventListener('click', () => navLinks.classList.toggle('open'));
  document.querySelectorAll('.nav-links a').forEach(a => a.addEventListener('click', () => navLinks.classList.remove('open')));
}

// ===== Modo arcade (tipografía y color de recreativa de los 90) =====
const skinBtn = document.getElementById('skinToggle');
if (skinBtn) {
  const cargarFuentes = () => {
    if (document.getElementById('arcadeFonts')) return;
    const l = document.createElement('link');
    l.id = 'arcadeFonts';
    l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?family=Press+Start+2P&family=VT323&display=swap';
    document.head.appendChild(l);
  };
  // La etiqueta dice a dónde lleva el botón, no dónde estás
  const etiqueta = () => {
    const arcade = html.getAttribute('data-skin') === 'arcade';
    const en = html.getAttribute('lang') === 'en';
    skinBtn.textContent = arcade ? (en ? 'REGULAR' : 'NORMAL') : '8BIT';
    skinBtn.title = arcade ? (en ? 'Back to the regular look' : 'Volver al aspecto normal') : 'Modo arcade';
  };
  etiqueta();
  window.actualizaPiel = etiqueta;
  skinBtn.addEventListener('click', () => {
    const on = html.getAttribute('data-skin') === 'arcade';
    if (on) { html.removeAttribute('data-skin'); } else { cargarFuentes(); html.setAttribute('data-skin', 'arcade'); }
    try { localStorage.setItem('skin', on ? 'normal' : 'arcade'); } catch (e) {}
    etiqueta();
  });
}

// ===== Linterna sobre los mapas: mueve el recorte que ilumina los puntos =====
if (matchMedia('(hover: hover)').matches) {
  document.querySelectorAll('svg.map, svg.card-glyph').forEach(svg => {
    const foco = svg.querySelector('circle.foco');
    const zona = svg.closest('.flip-card') || svg.closest('.resource-card') || svg;
    if (!foco) return;
    let pend = null;
    zona.addEventListener('mousemove', e => {
      if (pend) return;
      pend = requestAnimationFrame(() => {
        pend = null;
        const r = svg.getBoundingClientRect();
        if (!r.width) return;
        const vb = svg.viewBox.baseVal;
        foco.setAttribute('cx', ((e.clientX - r.left) / r.width * vb.width).toFixed(1));
        foco.setAttribute('cy', ((e.clientY - r.top) / r.height * vb.height).toFixed(1));
      });
    });
    zona.addEventListener('mouseleave', () => {
      foco.setAttribute('cx', '-9999');
      foco.setAttribute('cy', '-9999');
    });
  });
}

// ===== Dibujos que se trazan solos (anillos, estelas, cancha) =====
// Cada dibujo va en dos copias: la tenue (.fantasma) se ve siempre; la viva
// (.viva) se traza al pasar el cursor, con la animación de stroke-dashoffset
// que dispara la CSS. Aquí solo se mide cada trazo y se le da su retraso.
// Sin ratón, la copia viva se traza una vez al entrar en pantalla (.trazada).
(function () {
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sinRaton = matchMedia('(hover: none)').matches;
  const dibujos = [...document.querySelectorAll('.autodibujo')];
  if (!dibujos.length) return;
  dibujos.forEach(caja => {
    const viva = caja.querySelector('.viva');
    if (!viva) return;
    [...viva.querySelectorAll('path')].forEach((el, i) => {
      if (typeof el.getTotalLength !== 'function') return;
      const largo = el.getTotalLength();
      if (!largo) return;
      el.style.strokeDasharray = largo + ' ' + largo;
      el.style.setProperty('--largo', largo);
      if (!el.style.getPropertyValue('--d')) el.style.setProperty('--d', (i * 70) + 'ms');   // de dentro afuera
    });
    [...viva.querySelectorAll('circle')].forEach((el, i) => {
      if (!el.style.getPropertyValue('--d')) el.style.setProperty('--d', (1100 + i * 60) + 'ms');
    });
  });
  if (quieto) { dibujos.forEach(c => c.classList.add('trazada')); return; }
  if (sinRaton && 'IntersectionObserver' in window) {
    const obs = new IntersectionObserver(es => {
      es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('trazada'); obs.unobserve(e.target); } });
    }, { threshold: 0.35 });
    dibujos.forEach(c => obs.observe(c));
  }
})();

// ===== IA Lab: el texto completo, en una ventana =====
document.querySelectorAll('.lab-mas').forEach(b => {
  const ficha = document.getElementById(b.dataset.ficha);
  if (!ficha) return;
  b.addEventListener('click', () => ficha.showModal());
  ficha.querySelector('.cerrar').addEventListener('click', () => ficha.close());
  ficha.addEventListener('click', e => { if (e.target === ficha) ficha.close(); });
});
