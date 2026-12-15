/* Retreat-Seiten: Die Leiste mit dem Anmelde-Knopf erscheint nach dem Einstieg
   und verschwindet, sobald der Anmelde-Bereich oder der Footer zu sehen ist. */
(function () {
  var leiste = document.querySelector('.rt-leiste');
  var hero = document.querySelector('.hero-split');
  var ziel = document.querySelector('.rt-ziel');
  if (!leiste || !hero || !ziel) return;
  leiste.hidden = false;
  var wartet = false;
  function rechne() {
    wartet = false;
    var an = window.scrollY > hero.offsetHeight * 0.9 && ziel.getBoundingClientRect().top > window.innerHeight * 0.75;
    leiste.classList.toggle('is-da', an);
    leiste.inert = !an;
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

/* Bilderband: Videos laden und laufen nur, solange sie zu sehen sind */
(function () {
  var videos = document.querySelectorAll('.insta-band video, .an-karte video');
  if (!videos.length || !('IntersectionObserver' in window)) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var io = new IntersectionObserver(function (e) {
    e.forEach(function (x) {
      if (x.isIntersecting) { var p = x.target.play(); if (p) p.catch(function () {}); }
      else x.target.pause();
    });
  }, { threshold: 0.15 });
  videos.forEach(function (v) { io.observe(v); });
})();
