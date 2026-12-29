// Movimiento y filtros del sitio. Sin JavaScript, todo el contenido se ve igual.
(() => {
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $$ = (s, e = document) => [...e.querySelectorAll(s)];

  // Aparición al bajar
  const items = $$('.h4g-card, .h4g-curso, .h4g-caminos > a, .h4g-cierre, .h4g-lista, .h4g-contacto, .content > h2, .content .table-wrapper');
  if (quieto || !('IntersectionObserver' in window)) items.forEach((e) => e.classList.add('ver'));
  else {
    const ver = new IntersectionObserver((es) => es.filter((e) => e.isIntersecting).forEach((e, i) => {
      e.target.style.transitionDelay = `${Math.min(i, 5) * 70}ms`;
      e.target.classList.add('ver');
      ver.unobserve(e.target);
      setTimeout(() => (e.target.style.transitionDelay = ''), 1100);
    }), { rootMargin: '0px 0px -6% 0px' });
    items.forEach((e) => ver.observe(e));
  }

  // Sección actual en el índice lateral
  const enlaces = $$('.h4g-panel a[href*="#"]').filter((a) => !a.dataset.f);
  if (enlaces.length) {
    const marcar = () => {
      let actual = null;
      enlaces.forEach((a) => { const d = document.getElementById(decodeURIComponent(a.hash.slice(1))); if (d && d.getBoundingClientRect().top < 160) actual = a; });
      enlaces.forEach((a) => a.classList.toggle('actual', a === actual));
    };
    addEventListener('scroll', marcar, { passive: true });
    marcar();
  }

  // Filtro por etiqueta
  const ex = document.querySelector('.h4g-explorador');
  if (ex) {
    const cards = $$('.h4g-card', ex), chips = $$('.h4g-chip', ex), res = ex.querySelector('.h4g-resultado');
    const filtrar = () => {
      const pedido = decodeURIComponent(location.hash.slice(1));
      const chip = chips.find((c) => c.dataset.f && c.dataset.f === pedido);
      const f = chip ? pedido : '';
      let n = 0;
      cards.forEach((c) => {
        const si = !f || c.dataset.t.split(' ').includes(f);
        c.hidden = !si;
        if (si) { n++; c.classList.remove('entra'); void c.offsetWidth; c.classList.add('ver', 'entra'); }
      });
      chips.forEach((c) => { const a = c.dataset.f === f; c.classList.toggle('activa', a); a ? c.setAttribute('aria-current', 'true') : c.removeAttribute('aria-current'); });
      res.textContent = `${n} ${n === 1 ? 'material' : 'materiales'}${chip ? ` en “${chip.firstChild.textContent.trim()}”` : ''}`;
    };
    ex.addEventListener('click', (e) => {
      const a = e.target.closest('.h4g-chip, .h4g-tags a');
      if (!a) return;
      e.preventDefault();
      history.replaceState(null, '', a.hash);
      filtrar();
      if (a.closest('.h4g-tags')) ex.scrollIntoView({ behavior: quieto ? 'auto' : 'smooth' });
    });
    addEventListener('hashchange', filtrar);
    filtrar();
  }

  // Los elementos gráficos acompañan al mouse
  if (!quieto && matchMedia('(hover: hover)').matches) $$('.h4g-hero, .h4g-cab-t, .h4g-caminos > a').forEach((caja) => {
    const mover = (x, y) => { caja.style.setProperty('--px', x.toFixed(3)); caja.style.setProperty('--py', y.toFixed(3)); };
    caja.addEventListener('pointermove', (e) => {
      const r = caja.getBoundingClientRect();
      mover((e.clientX - r.left) / r.width - 0.5, (e.clientY - r.top) / r.height - 0.5);
    });
    caja.addEventListener('pointerleave', () => mover(0, 0));
  });
})();
