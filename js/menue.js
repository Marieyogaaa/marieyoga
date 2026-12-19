/* Hauptmenü. Desktop: große Fläche mit Unterpunkten und Foto beim Darüberfahren.
   Handy und Tablet: bildschirmfüllendes Menü, Unterpunkte klappen auf. */
(function () {
  var mn = document.querySelector('.mn');
  if (!mn) return;
  var nav = mn.querySelector('.mn-nav');
  var burger = mn.querySelector('.mn-burger');
  var gruppen = [].slice.call(mn.querySelectorAll('.mn-mit'));
  var klein = window.matchMedia('(max-width: 999px)');
  var zeiger = window.matchMedia('(hover: hover) and (pointer: fine)');
  var warte;

  function oben() { mn.classList.toggle('is-gescrollt', window.scrollY > 40); }
  window.addEventListener('scroll', oben, { passive: true });
  oben();

  function fotos(li) {
    li.querySelectorAll('img[data-src]').forEach(function (i) {
      i.src = i.getAttribute('data-src');
      i.removeAttribute('data-src');
    });
  }
  function zeige(li) {
    clearTimeout(warte);
    gruppen.forEach(function (g) {
      g.classList.toggle('is-an', g === li);
      g.querySelector('.mn-auf').setAttribute('aria-expanded', g === li);
    });
    if (li && !klein.matches) fotos(li);
    if (!klein.matches) mn.classList.toggle('is-offen', !!li);
  }
  function spaeter(li, ms) {
    clearTimeout(warte);
    warte = setTimeout(function () { zeige(li); }, ms);
  }

  gruppen.forEach(function (li) {
    var link = li.querySelector('a');
    li.addEventListener('mouseenter', function () {
      if (!klein.matches && zeiger.matches) spaeter(li, mn.classList.contains('is-offen') ? 60 : 110);
    });
    li.querySelector('.mn-auf').addEventListener('click', function () {
      zeige(li.classList.contains('is-an') ? null : li);
    });
    // Tippen auf breiten Touch-Geräten: erst öffnen, dann folgen
    link.addEventListener('click', function (e) {
      if (!klein.matches && !zeiger.matches && !li.classList.contains('is-an')) { e.preventDefault(); zeige(li); }
    });
    var bilder = li.querySelectorAll('.mn-foto img');
    li.querySelectorAll('.mn-sub li a').forEach(function (a, n) {
      function an() { bilder.forEach(function (b, i) { b.classList.toggle('is-an', i === n); }); }
      a.addEventListener('mouseenter', an);
      a.addEventListener('focus', an);
    });
  });
  // Über einem Punkt ohne Unterpunkte oder neben dem Menü: Fläche schließen
  mn.querySelectorAll('.mn-haupt > li:not(.mn-mit), .mn-cta, .mn-logo').forEach(function (el) {
    el.addEventListener('mouseenter', function () { if (!klein.matches) spaeter(null, 60); });
  });
  mn.addEventListener('mouseleave', function () { if (!klein.matches) spaeter(null, 180); });
  mn.addEventListener('mouseenter', function () { if (mn.classList.contains('is-offen')) clearTimeout(warte); });

  function schalte(auf) {
    mn.classList.toggle('is-menue', auf);
    document.documentElement.classList.toggle('menue-offen', auf);
    burger.setAttribute('aria-expanded', auf);
    burger.setAttribute('aria-label', auf ? 'Menü schließen' : 'Menü öffnen');
    if (!auf) zeige(null);
  }
  burger.addEventListener('click', function () { schalte(!mn.classList.contains('is-menue')); });
  nav.addEventListener('click', function (e) {
    if (e.target.closest('a') && !e.defaultPrevented) { schalte(false); }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var li = mn.querySelector('.mn-mit.is-an');
    if (mn.classList.contains('is-menue')) { schalte(false); burger.focus(); }
    else if (li) { var innen = li.contains(document.activeElement); zeige(null); if (innen) li.querySelector('a').focus(); }
  });
  mn.addEventListener('focusout', function (e) {
    if (!klein.matches && e.relatedTarget && !mn.contains(e.relatedTarget)) zeige(null);
  });
  document.addEventListener('click', function (e) { if (!mn.contains(e.target) && !klein.matches) zeige(null); });
  klein.addEventListener('change', function () { mn.classList.remove('is-offen'); schalte(false); });

  var seite = window.location.pathname.split('/').pop() || 'index.html';
  mn.querySelectorAll('.mn-haupt > li > a, .mn-cta').forEach(function (a) {
    if (a.getAttribute('href') === seite) a.setAttribute('aria-current', 'page');
  });
})();
