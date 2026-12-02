document.addEventListener('DOMContentLoaded', async () => {
  const box = document.getElementById('eventsContainer');
  const input = document.getElementById('searchInput');
  const status = document.getElementById('status');
  let events = [];

  function fillGallery(ev, host) {
    const groups = {};
    ev.photos.forEach(p => (groups[p.groupId || 'autre'] ||= []).push(p));
    for (const [g, list] of Object.entries(groups)) {
      const h = document.createElement('h4');
      h.className = 'group-h'; h.textContent = `Équipage du/de : ${g.toUpperCase()} (${list.length})`;
      const grid = document.createElement('div'); grid.className = 'thumbs';
      list.forEach((p, idx) => {
        const it = document.createElement('div');
        it.className = 'photo-item'; it.tabIndex = 0; it.setAttribute('role', 'button');
        it.append(lazyImg(p.thumb || p.src, p.description || p.title));
        const open = () => Lightbox.open(list, idx);
        it.onclick = open;
        it.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } };
        grid.append(it);
      });
      host.append(h, grid);
    }
  }

  function render() {
    const t = norm(input.value).trim();
    const list = events.filter(ev => !t ||
      norm(`${ev.eventName} ${ev.eventDescription} ${ev.photos.map(p => p.groupId + ' ' + p.description).join(' ')}`).includes(t));
    status.textContent = `${list.length} événement${list.length > 1 ? 's' : ''}`;
    box.replaceChildren();
    if (!list.length) { box.innerHTML = '<p class="empty">Aucun événement trouvé.</p>'; return; }
    list.forEach(ev => {
      const d = document.createElement('details'); d.className = 'acc';
      d.innerHTML = `<summary><h3>${esc(ev.eventName)}</h3>
        <span><span class="n">${ev.photos.length} photos</span> <span class="arrow">▶</span></span></summary>
        <div class="dc"><p>${esc(ev.eventDescription)}</p><div class="gal"></div></div>`;
      d.addEventListener('toggle', () => {   // miniatures créées à l'ouverture seulement
        const g = d.querySelector('.gal');
        if (d.open && !g.childElementCount) fillGallery(ev, g);
      });
      box.append(d);
    });
    if (list.length === 1) box.firstChild.open = true;
  }

  const setAll = o => box.querySelectorAll('details').forEach(d => d.open = o);
  document.getElementById('openAll').onclick = () => setAll(true);
  document.getElementById('closeAll').onclick = () => setAll(false);
  input.addEventListener('input', debounce(render));

  try {
    const res = await fetch('data/aviron.json', { cache: 'no-cache' });
    if (!res.ok) throw new Error(res.status);
    events = await res.json();
    render();
  } catch (e) {
    console.error(e);
    box.innerHTML = '<p class="empty">Erreur de chargement.</p>';
  }
});
