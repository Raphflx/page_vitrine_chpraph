/* Favicon chp.raph : suit le thème de la page (bouton soleil / lune).
 * Thème sombre de la page -> favicon-dark.svg ; thème clair -> favicon-light.svg.
 * Le thème est lu sur <html> ou <body> : data-theme="dark|light",
 * ou classe "dark" / "light". Sans indication, on suit le thème du système.
 */
(function () {
  // Noms de fichiers, résolus par rapport au <link id="favicon"> de la page
  var ICONS = { dark: 'favicon-dark.svg', light: 'favicon-light.svg' };

  function currentTheme() {
    var els = [document.documentElement, document.body];
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (!el) continue;
      var t = el.getAttribute('data-theme');
      if (t === 'dark' || t === 'light') return t;
      if (el.classList.contains('dark')) return 'dark';
      if (el.classList.contains('light')) return 'light';
    }
    return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  }

  function apply() {
    var link = document.getElementById('favicon');
    if (!link) return;
    // Résout le nom de fichier par rapport au favicon actuel : marche depuis la racine comme depuis games/
    var href = new URL(ICONS[currentTheme()], link.href).href;
    if (link.href !== href) link.href = href;
  }

  // Réagit au clic sur le bouton de thème (changement d'attribut ou de classe)
  var obs = new MutationObserver(apply);
  var opts = { attributes: true, attributeFilter: ['class', 'data-theme'] };
  obs.observe(document.documentElement, opts);
  document.addEventListener('DOMContentLoaded', function () {
    if (document.body) obs.observe(document.body, opts);
    apply();
  });

  // Et au changement de thème du système, si la page le suit
  window.matchMedia('(prefers-color-scheme: light)').addEventListener('change', apply);

  apply();
})();
