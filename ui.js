/* Partagé : thème sombre, retour en haut, lightbox, utilitaires */
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const debounce = (f, ms = 150) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => f(...a), ms); }; };

/* Image fondue à l'apparition */
function lazyImg(src, alt, w, h) {
  const img = new Image();
  img.loading = 'lazy'; img.decoding = 'async'; img.alt = alt || '';
  if (w && h) { img.width = w; img.height = h; }
  img.addEventListener('load', () => img.classList.add('loaded'));
  img.addEventListener('error', () => img.classList.add('loaded'));
  img.src = src;
  if (img.complete) img.classList.add('loaded');
  return img;
}

document.addEventListener('DOMContentLoaded', () => {
  const root = document.documentElement, tg = document.getElementById('themeToggle');
  const paint = () => tg && (tg.textContent = root.dataset.mode === 'dark' ? '☀️' : '🌙');
  paint();
  tg?.addEventListener('click', () => {
    root.dataset.mode = root.dataset.mode === 'dark' ? 'light' : 'dark';
    try { localStorage.mode = root.dataset.mode; } catch (e) {}
    paint();
  });
  const top = document.getElementById('topBtn');
  if (top) {
    addEventListener('scroll', () => top.classList.toggle('show', scrollY > 600), { passive: true });
    top.addEventListener('click', () => scrollTo({ top: 0 }));
  }
});

const Lightbox = (() => {
  let el, img, cap, cnt, dl, list = [], i = 0, x0 = null, opener = null;
  const q = s => el.querySelector(s);
  function build() {
    el = document.createElement('div'); el.className = 'lb'; el.hidden = true;
    el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
    el.innerHTML = `<button class="lb-btn lb-close" aria-label="Fermer">✕</button>
      <a class="lb-btn lb-dl" download aria-label="Télécharger">⬇</a>
      <button class="lb-btn lb-fs" aria-label="Plein écran">⛶</button>
      <button class="lb-btn lb-nav lb-prev" aria-label="Précédent">❮</button>
      <figure><img alt=""><figcaption></figcaption></figure>
      <button class="lb-btn lb-nav lb-next" aria-label="Suivant">❯</button><span class="lb-count"></span>`;
    document.body.append(el);
    img = q('img'); cap = q('figcaption'); cnt = q('.lb-count'); dl = q('.lb-dl');
    q('.lb-close').onclick = close;
    q('.lb-prev').onclick = () => go(-1); q('.lb-next').onclick = () => go(1);
    q('.lb-fs').onclick = () => document.fullscreenElement ? document.exitFullscreen() : el.requestFullscreen?.();
    el.addEventListener('click', e => { if (e.target === el || e.target.tagName === 'FIGURE') close(); });
    el.addEventListener('touchstart', e => x0 = e.touches[0].clientX, { passive: true });
    el.addEventListener('touchend', e => {
      if (x0 === null) return;
      const d = e.changedTouches[0].clientX - x0; x0 = null;
      if (Math.abs(d) > 50) go(d < 0 ? 1 : -1);
    });
    addEventListener('keydown', e => {
      if (el.hidden) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowLeft') go(-1);
      else if (e.key === 'ArrowRight') go(1);
      else if (e.key === 'f') q('.lb-fs').click();
    });
  }
  function show() {
    const p = list[i], n = list.length;
    img.src = p.thumb || p.src; img.alt = p.title || ''; img.classList.add('blur');
    const big = new Image();
    big.onload = () => { if (list[i] === p) { img.src = p.src; img.classList.remove('blur'); } };
    big.src = p.src;
    cap.textContent = [p.title, p.description].filter(Boolean).join(' — ');
    cnt.textContent = `${i + 1} / ${n}`; dl.href = p.src;
    el.querySelectorAll('.lb-nav').forEach(b => b.hidden = n < 2);
    [list[(i + 1) % n], list[(i - 1 + n) % n]].forEach(o => { new Image().src = o.src; });
  }
  function go(d) { i = (i + d + list.length) % list.length; show(); }
  function open(photos, index = 0) {
    if (!el) build();
    list = photos; i = Math.max(0, index); opener = document.activeElement;
    el.hidden = false; document.body.style.overflow = 'hidden'; show(); q('.lb-close').focus();
  }
  function close() {
    el.hidden = true; document.body.style.overflow = '';
    if (document.fullscreenElement) document.exitFullscreen();
    opener?.focus?.();
  }
  return { open };
})();
