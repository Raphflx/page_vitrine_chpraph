// not-found.js — affiche l'adresse demandée dans le schéma de la page 404

const lostPath = document.getElementById('lost-path');

if (lostPath) {
  let path = location.pathname;
  try {
    path = decodeURIComponent(path);
  } catch (e) {
    // Adresse mal encodée : on garde la version brute
  }

  // Sur la page 404.html ouverte directement, on garde le libellé par défaut
  if (path && path !== '/' && !path.endsWith('/404.html')) {
    const MAX = 28;
    lostPath.textContent = path.length > MAX ? path.slice(0, MAX - 1) + '…' : path;
  }
}
