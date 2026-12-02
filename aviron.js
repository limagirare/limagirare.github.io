<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Galerie Aviron</title>
  <script>document.documentElement.dataset.mode=localStorage.mode||(matchMedia("(prefers-color-scheme:dark)").matches?"dark":"light")</script>
  <link rel="stylesheet" href="style.css">
  <link rel="shortcut icon" href="logo.png" type="image/x-icon">
</head>
<body>
  <header>
    <h1>Événements Aviron du TUC</h1>
    <div class="bar">
      <input type="search" id="searchInput" placeholder="Rechercher un événement, un club…" aria-label="Rechercher">
      <button class="icon-btn" id="themeToggle" aria-label="Changer de thème">🌙</button>
      <a class="icon-btn insta" href="https://www.instagram.com/TON_COMPTE/" target="_blank" rel="noopener noreferrer" aria-label="Instagram" title="Instagram"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg></a>
    </div>
  </header>
  <main>
    <section class="panel">
      <a href="index.html" class="pill">← Page principale</a>
      <button class="pill" id="openAll">Tout ouvrir</button>
      <button class="pill" id="closeAll">Tout fermer</button>
    </section>
    <p class="status" id="status" aria-live="polite">Chargement…</p>
    <div id="eventsContainer"></div>
  </main>
  <button class="icon-btn" id="topBtn" aria-label="Haut de page">↑</button>
  <footer><p>&copy; 2025 Ma Galerie Photo</p></footer>
  <script src="ui.js"></script>
  <script src="aviron.js"></script>
</body>
</html>
