/* Retreat-Bereich: Das Bild steht erst allein. Beim Weiterscrollen bleibt es
   stehen, wird etwas dunkler und der Text steigt darüber auf. */
(function () {
  var zug = document.querySelector('.zug');
  if (!zug || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var teil = zug.querySelector('.st-voll--zug');
  var wartet = false;
  zug.classList.add('is-aktiv');

  function stufe(p, von, bis) {
    var t = Math.max(0, Math.min(1, (p - von) / (bis - von)));
    return t * t * (3 - 2 * t);
  }
  function rechne() {
    wartet = false;
    var r = zug.getBoundingClientRect();
    var oben = parseFloat(getComputedStyle(teil).top) || 0;
    var weg = r.height - teil.offsetHeight;
    var p = Math.max(0, Math.min(1, (oben - r.top) / weg));
    teil.style.setProperty('--dunkel', stufe(p, 0.16, 0.5).toFixed(3));
    teil.style.setProperty('--titel', stufe(p, 0.22, 0.5).toFixed(3));
    teil.style.setProperty('--text', stufe(p, 0.46, 0.74).toFixed(3));
    teil.style.setProperty('--zoom', (1.08 - 0.08 * p).toFixed(4));
    teil.classList.toggle('is-lesbar', p > 0.55);
  }
  function melde() {
    if (wartet) return;
    wartet = true;
    requestAnimationFrame(rechne);
  }
  window.addEventListener('scroll', melde, { passive: true });
  window.addEventListener('resize', melde);
  // Mit der Tastatur erreicht: an die Stelle springen, an der der Text steht
  teil.addEventListener('focusin', function () {
    if (!teil.classList.contains('is-lesbar')) window.scrollTo(0, zug.offsetTop + zug.offsetHeight - window.innerHeight);
  });
  rechne();
})();
