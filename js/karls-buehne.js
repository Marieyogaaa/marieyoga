/* Kapitel-Ansicht eines Retreats: Reiter unten, großes Bild und kleine Bilder rechts */
(function () {
  document.querySelectorAll('.kb').forEach(function (kb) {
    var tabs = [].slice.call(kb.querySelectorAll('[role="tab"]'));
    var kapitel = [].slice.call(kb.querySelectorAll('.kb-kapitel'));
    var bgs = [].slice.call(kb.querySelectorAll('.kb-bg'));

    function zeige(n) {
      tabs.forEach(function (t, i) {
        t.setAttribute('aria-selected', i === n);
        t.tabIndex = i === n ? 0 : -1;
        kapitel[i].hidden = i !== n;
        bgs[i].classList.toggle('is-on', i === n);
      });
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { zeige(i); });
      t.addEventListener('keydown', function (e) {
        var d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (!d) return;
        e.preventDefault();
        var n = (i + d + tabs.length) % tabs.length;
        zeige(n);
        tabs[n].focus();
      });
    });

    kapitel.forEach(function (k) {
      var gross = k.querySelector('.kb-gross');
      var thumbs = [].slice.call(k.querySelectorAll('.kb-thumb'));
      thumbs.forEach(function (b) {
        b.addEventListener('click', function () {
          thumbs.forEach(function (x) {
            x.classList.toggle('is-on', x === b);
            x === b ? x.setAttribute('aria-current', 'true') : x.removeAttribute('aria-current');
          });
          gross.src = b.querySelector('img').src;
          gross.alt = b.getAttribute('aria-label').replace(/^.*?: /, '');
        });
      });
    });
  });
})();
