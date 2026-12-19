/* Footer: wird beim Scrollen von der Seite freigegeben. Der Inhalt läuft
   langsamer mit und wird heller, unten in der Mitte steigt das Logo auf.
   Ohne Skript steht alles einfach da. */
(function () {
  var fuss = document.querySelector('.fuss');
  if (!fuss) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var innen = fuss.querySelector('.fuss-innen');
  var logo = fuss.querySelector('.fuss-marke img');
  var wartet = false;

  function rechne() {
    wartet = false;
    var h = window.innerHeight;
    var r = fuss.getBoundingClientRect();
    var weg = Math.min(r.height, h);
    var rest = Math.max(0, r.bottom - h);
    var p = rest < 2 ? 1 : Math.max(0, Math.min(1, (h - r.top) / weg));
    innen.style.transform = p < 1 ? 'translate3d(0,' + (-(1 - p) * weg * 0.3).toFixed(1) + 'px,0)' : '';
    innen.style.opacity = p < 1 ? (0.25 + 0.75 * p).toFixed(3) : '';
    var q = 1 - Math.min(1, rest / (logo.offsetHeight * 1.2));
    q = 1 - Math.pow(1 - q, 2);
    logo.style.transform = q < 1 ? 'translate3d(0,' + ((1 - q) * 90).toFixed(1) + '%,0)' : '';
    logo.style.opacity = q < 1 ? q.toFixed(3) : '';
  }
  function melde() {
    if (wartet) return;
    wartet = true;
    requestAnimationFrame(rechne);
  }
  window.addEventListener('scroll', melde, { passive: true });
  window.addEventListener('resize', melde);
  rechne();
})();
