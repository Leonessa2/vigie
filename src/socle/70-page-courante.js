(function () {
  var ici = location.pathname;
  document.querySelectorAll('nav.main a, #menu-m a, .barre a:not([data-ouvrir-palette])').forEach(function (a) {
    if (a.pathname === '/' ? ici === '/' : ici.indexOf(a.pathname) === 0) {
      a.setAttribute('aria-current', a.pathname === ici ? 'page' : 'true');
    }
  });
  // « Today » et « Yesterday » se calculent chez le lecteur : la page peut dater d'hier.
  var jours = {};
  ['Today', 'Yesterday'].forEach(function (nom, i) {
    var d = new Date(); d.setDate(d.getDate() - i);
    jours[[d.getFullYear(), ('0' + (d.getMonth() + 1)).slice(-2), ('0' + d.getDate()).slice(-2)].join('-')] = nom;
  });
  document.querySelectorAll('[data-jour]').forEach(function (s) { if (jours[s.dataset.jour]) s.textContent = jours[s.dataset.jour]; });
  // Sur téléphone, la bande des plateformes défile : on amène la plateforme affichée sous les yeux.
  var bande = document.querySelector('.chaines'), elle = bande && bande.querySelector('[aria-current]');
  if (elle) document.fonts.ready.then(function () { bande.scrollLeft = elle.offsetLeft - 48; });
})();
