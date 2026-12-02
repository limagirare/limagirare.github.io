document.addEventListener('DOMContentLoaded', async () => {
  const grid = document.getElementById('photoGrid');
  const input = document.getElementById('searchInput');
  const status = document.getElementById('status');
  const buttons = [...document.querySelectorAll('.filter-btn[data-theme]')];
  let photos = [], theme = 'all', term = '';

  // état <-> URL (#theme=nature&q=lac) : liens partageables
  const readHash = () => {
    const p = new URLSearchParams(location.hash.slice(1));
    theme = p.get('theme') || 'all'; term = p.get('q') || ''; input.value = term;
  };
  const writeHash = () => {
    const p = new URLSearchParams();
    if (theme !== 'all') p.set('theme', theme);
    if (term) p.set('q', term);
    history.replaceState(null, '', p.toString() ? '#' + p : location.pathname + location.search);
  };

  const visible = () => {
    const t = norm(term).trim();
    return photos.filter(p => p.displayInGrid &&
      (theme === 'all' || p.theme === theme) &&
      (!t || norm(`${p.title} ${p.description} ${p.theme}`).includes(t)));
  };

  function render() {
    const list = visible();
    buttons.forEach(b => b.classList.toggle('active', b.dataset.theme === theme));
    status.textContent = `${list.length} photo${list.length > 1 ? 's' : ''}`;
    grid.replaceChildren();
    if (!list.length) { grid.innerHTML = '<p class="empty">Aucune photo trouvée.</p>'; return; }
    const frag = document.createDocumentFragment();
    list.forEach(p => {
      const item = document.createElement('div');
      item.className = 'photo-item'; item.tabIndex = 0; item.setAttribute('role', 'button');
      item.append(lazyImg(p.thumb || p.src, p.title));
      const info = document.createElement('div');
      info.className = 'photo-info';
      info.innerHTML = `<h3>${esc(p.title)}</h3><p>${esc(p.description)}</p>`;
      item.append(info);
      const open = () => {
        const group = photos.filter(x => x.groupId === p.groupId);
        Lightbox.open(group, group.findIndex(x => x.id === p.id));
      };
      item.onclick = open;
      item.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } };
      frag.append(item);
    });
    grid.append(frag);
  }

  const update = () => { writeHash(); render(); };

  buttons.forEach(b => b.addEventListener('click', () => { theme = b.dataset.theme; update(); }));
  input.addEventListener('input', debounce(() => { term = input.value; update(); }));
  addEventListener('keydown', e => {
    if (e.key === '/' && document.activeElement !== input) { e.preventDefault(); input.focus(); }
  });
  addEventListener('hashchange', () => { readHash(); render(); });

  try {
    const res = await fetch('data/gallery.json', { cache: 'no-cache' });
    if (!res.ok) throw new Error(res.status);
    photos = await res.json();
    // compteurs sur les boutons de thème
    buttons.forEach(b => {
      const n = photos.filter(p => p.displayInGrid && (b.dataset.theme === 'all' || p.theme === b.dataset.theme)).length;
      b.insertAdjacentHTML('beforeend', `<small>${n}</small>`);
    });
    readHash(); render();
  } catch (e) {
    console.error(e);
    grid.innerHTML = '<p class="empty">Impossible de charger les photos.</p>';
  }
});
