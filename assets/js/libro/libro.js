// Lector: abre cada documento como un libro y pasa las páginas con una transición.
(() => {
  const aca = document.currentScript.src;
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const enlaces = [...document.querySelectorAll('a[data-libro]')];
  if (!enlaces.length || !window.HTMLDialogElement) return;

  const d = document.createElement('dialog');
  d.className = 'h4g-lector';
  d.setAttribute('aria-labelledby', 'lector-titulo');
  d.innerHTML = `<header><h2 id="lector-titulo"></h2>
    <a class="h4g-boton" download hidden>Descargar PDF</a><button type="button" data-a="lupa" aria-pressed="false">Acercar</button><button type="button" data-a="cerrar">Cerrar</button></header>
    <div class="mesa"></div><div class="lupa" hidden tabindex="0"></div>
    <footer><button type="button" data-a="antes">Anterior</button>
    <label><span class="donde" aria-live="polite"></span><input type="range" min="1" step="1" aria-label="Ir a la página"></label>
    <button type="button" data-a="sigue">Siguiente</button></footer>`;
  document.body.append(d);
  const $ = (s) => d.querySelector(s);
  const mesa = $('.mesa'), lupa = $('.lupa'), barra = $('input'), donde = $('.donde');
  let pf, libro, base, titulo, hojas = [], actual = 0, doble = false, cargando;

  const motor = () => (cargando ||= new Promise((ok, mal) => {
    const s = document.createElement('script');
    s.src = aca.replace(/libro\.js.*$/, 'page-flip.browser.js');
    s.onload = ok; s.onerror = mal;
    document.head.append(s);
  }));

  const hoja = (i) => {
    const h = document.createElement('div');
    h.className = 'hoja';
    h.setAttribute('role', 'group');
    h.setAttribute('aria-label', `${titulo}, página ${i + 1} de ${libro.n}`);
    const cara = document.createElement('div'); // page-flip reescribe el estilo de la hoja, no el de la cara
    cara.className = 'cara';
    h.append(cara);
    (libro.links[i + 1] || []).forEach(([x, y, w, a, url]) => {
      const l = document.createElement('a');
      Object.assign(l, { href: url, target: '_blank', rel: 'noopener', ariaLabel: `Abrir ${new URL(url).hostname}` });
      l.style.cssText = `left:${x}%;top:${y}%;width:${w}%;height:${a}%`;
      cara.append(l);
    });
    return h;
  };
  const pintar = (h, i) => { const c = h?.firstChild; if (c && !c.style.backgroundImage) c.style.backgroundImage = `url("${base}${i + 1}.webp")`; };
  const cargar = (i) => { for (let k = Math.max(0, i - 3); k <= Math.min(libro.n - 1, i + 5); k++) pintar(hojas[k], k); };

  // Páginas a la vista: la tapa va sola, después de a dos
  const visibles = (i) => {
    if (!doble || i === 0) return [i];
    const a = i % 2 ? i : i - 1;
    return a + 1 < libro.n ? [a, a + 1] : [a];
  };
  const estado = (i) => {
    actual = i;
    cargar(i);
    const v = visibles(i);
    donde.textContent = `${v.length > 1 ? `páginas ${v[0] + 1} y ${v[1] + 1}` : `página ${v[0] + 1}`} de ${libro.n}`;
    barra.value = v[0] + 1;
    $('[data-a=antes]').disabled = v[0] === 0;
    $('[data-a=sigue]').disabled = v[v.length - 1] === libro.n - 1;
    hojas.forEach((h, k) => { h.inert = !v.includes(k); });
    // La tapa y la contratapa quedan centradas
    if (doble) mesa.firstChild.style.translate = v.length > 1 ? '0' : v[0] === 0 ? '-25%' : '25%';
  };

  const armar = () => {
    if (pf) { try { pf.destroy(); } catch (e) { /* ya no estaba */ } pf = null; }
    mesa.textContent = '';
    const r = libro.w / libro.h, W = mesa.clientWidth - 24, H = mesa.clientHeight - 24;
    doble = r < 1 && libro.n > 1 && W / H > 1.1;
    const w = Math.floor(Math.min(doble ? W / 2 : W, H * r)), h = Math.floor(w / r);
    const caja = document.createElement('div');
    caja.className = 'libro';
    caja.style.width = `${doble ? w * 2 : w}px`;
    caja.style.height = `${h}px`;
    const raiz = document.createElement('div');
    caja.append(raiz);
    mesa.append(caja);
    hojas = Array.from({ length: libro.n }, (_, i) => hoja(i));
    raiz.append(...hojas);
    pf = new St.PageFlip(raiz, { width: w, height: h, size: 'fixed', startPage: actual, showCover: doble, usePortrait: true, flippingTime: quieto ? 1 : 900, maxShadowOpacity: 0.35, mobileScrollSupport: false, swipeDistance: 20, showPageCorners: !quieto });
    pf.loadFromHTML(hojas);
    pf.on('flip', (e) => estado(e.data));
    estado(actual);
  };

  const acercar = (si) => {
    lupa.hidden = !si;
    mesa.style.visibility = si ? 'hidden' : '';
    const b = $('[data-a=lupa]');
    b.setAttribute('aria-pressed', si);
    b.textContent = si ? 'Alejar' : 'Acercar';
    lupa.textContent = '';
    if (!si) return;
    const w = Math.max(hojas[0].offsetWidth * 1.9, Math.min(1000, innerWidth * 2.2));
    visibles(actual).forEach((i) => {
      const h = hoja(i);
      h.style.width = `${w}px`;
      h.style.aspectRatio = `${libro.w} / ${libro.h}`;
      pintar(h, i);
      lupa.append(h);
    });
    lupa.scrollTo(0, 0);
    lupa.focus();
  };

  const pasar = (n) => {
    const v = visibles(actual), a = n > 0 ? v[v.length - 1] + 1 : v[0] - 1;
    if (a < 0 || a >= libro.n) return;
    cargar(a);
    if (!lupa.hidden) { pf.turnToPage(a); estado(a); acercar(true); } else if (quieto) { pf.turnToPage(a); estado(a); } else n > 0 ? pf.flipNext('bottom') : pf.flipPrev('bottom');
  };

  const abrir = async (a) => {
    libro = JSON.parse(a.dataset.libro);
    base = new URL(a.dataset.src, location.href).href.replace(/1\.webp$/, '');
    titulo = a.textContent.trim();
    actual = 0;
    $('h2').textContent = titulo;
    barra.max = libro.n;
    const baja = $('header a'), pdf = a.dataset.descarga && a.closest('.h4g-card').querySelector('.h4g-descarga');
    baja.hidden = !pdf;
    if (pdf) baja.href = pdf.href;
    $('footer').hidden = libro.n === 1;
    mesa.textContent = '';
    d.showModal();
    document.documentElement.style.overflow = 'hidden';
    try { await motor(); } catch (e) { cargando = null; mesa.textContent = 'No se pudo abrir el documento. Recargá la página y probá de nuevo.'; return; }
    if (!d.open) return;
    armar();
    acercar(false);
  };

  enlaces.forEach((a) => a.addEventListener('click', (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    abrir(a);
  }));
  d.addEventListener('click', (e) => {
    const a = e.target.closest('[data-a]')?.dataset.a;
    if (a === 'cerrar') d.close();
    if (a === 'lupa') acercar(lupa.hidden);
    if (a === 'antes') pasar(-1);
    if (a === 'sigue') pasar(1);
  });
  d.addEventListener('close', () => { document.documentElement.style.overflow = ''; if (pf) { try { pf.destroy(); } catch (e) { /* nada */ } pf = null; } mesa.textContent = lupa.textContent = ''; });
  d.addEventListener('keydown', (e) => {
    if (e.target === barra) return;
    if (e.key === 'ArrowRight' && lupa.hidden) pasar(1);
    if (e.key === 'ArrowLeft' && lupa.hidden) pasar(-1);
  });
  d.addEventListener('contextmenu', (e) => e.preventDefault());
  d.addEventListener('dragstart', (e) => e.preventDefault());
  barra.addEventListener('input', () => { const i = barra.value - 1; pf.turnToPage(i); estado(i); if (!lupa.hidden) acercar(true); });

  // Con la lupa, la página se arrastra con el mouse
  let p0;
  lupa.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse' && !e.target.closest('a')) { p0 = [e.clientX + lupa.scrollLeft, e.clientY + lupa.scrollTop]; lupa.setPointerCapture(e.pointerId); } });
  lupa.addEventListener('pointermove', (e) => { if (p0) lupa.scrollTo(p0[0] - e.clientX, p0[1] - e.clientY); });
  ['pointerup', 'pointercancel'].forEach((t) => lupa.addEventListener(t, () => { p0 = null; }));

  let t;
  addEventListener('resize', () => { clearTimeout(t); t = setTimeout(() => { if (d.open && pf) { acercar(false); armar(); } }, 200); });

  const pedido = () => { const a = location.hash.startsWith('#leer-') && document.getElementById(location.hash.slice(1))?.querySelector('a[data-libro]'); if (a && !d.open) abrir(a); };
  addEventListener('hashchange', pedido);
  pedido();
})();
