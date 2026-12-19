/* Geteilter Einstieg: Video anhalten und abspielen */
(function () {
  var hero = document.querySelector('.hero-split');
  if (!hero) return;

  var video = hero.querySelector('video');
  if (video) {
    var toggle = hero.querySelector('.hs-pause');
    function label() {
      toggle.classList.toggle('is-paused', video.paused);
      toggle.setAttribute('aria-label', video.paused ? 'Video abspielen' : 'Video anhalten');
    }
    video.addEventListener('play', label);
    video.addEventListener('pause', label);
    toggle.addEventListener('click', function () { video.paused ? video.play() : video.pause(); });
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      video.removeAttribute('autoplay');
      video.pause();
    }
    label();
  }

  // Übergang: Der Einstieg läuft beim Scrollen nur mit einem Drittel der
  // Geschwindigkeit mit und wird dunkler, bis der nächste Bereich ihn verdeckt.
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var wartet = false;
  function rechne() {
    wartet = false;
    var h = hero.offsetHeight;
    var y = Math.max(0, Math.min(h, window.scrollY));
    hero.style.transform = y ? 'translate3d(0,' + (y * 0.66).toFixed(1) + 'px,0)' : '';
    hero.style.setProperty('--hs-dunkel', (0.72 * y / h).toFixed(3));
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
