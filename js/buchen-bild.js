/* Buchen: Das große Foto links zeigt immer das Angebot, über dem die Maus steht
   oder das gerade den Fokus hat. */
(function () {
  var bilder = [].slice.call(document.querySelectorAll('.bu-bilder img'));
  var zeilen = [].slice.call(document.querySelectorAll('.bu-zeile'));
  if (!bilder.length) return;
  var ebene = 1, jetzt = bilder[0];

  function zeige(zeile) {
    if (!zeile) return;
    var name = zeile.querySelector('.bu-klein').getAttribute('src').split('/').pop().replace('.jpg', '');
    var neu = bilder.filter(function (b) { return b.dataset.bild === name; })[0];
    if (!neu || neu === jetzt) return;
    jetzt = neu;
    neu.style.zIndex = ++ebene;
    neu.classList.remove('is-an');
    void neu.offsetWidth;
    neu.classList.add('is-an');
  }
  zeilen.forEach(function (z) {
    z.addEventListener('mouseenter', function () { zeige(z); });
    z.addEventListener('focusin', function () { zeige(z); });
  });
  document.querySelectorAll('.filter-btn').forEach(function (b) {
    b.addEventListener('click', function () {
      zeige(zeilen.filter(function (z) { return !z.hidden; })[0]);
    });
  });
})();
