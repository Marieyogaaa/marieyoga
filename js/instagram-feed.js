// Instagram-Band: eigene Fotos als Start, nach Zustimmung die echten Beiträge
// über Behold (feeds.behold.so). Beim Darüberfahren gleitet das Band langsam
// weiter und kehrt am Ende um. Pfeile und Wischen gehen immer.

var IG_FEED_URL = 'https://feeds.behold.so/Obnzxd1GsCsK3oDGQv4c';
var IG_POST_COUNT = 12;

document.addEventListener('DOMContentLoaded', function () {
  document.querySelectorAll('.insta-band').forEach(bewegeBand);
  var band = document.querySelector('.insta:not(.rt-band) .insta-band');
  if (!band) return;

  if (localStorage.getItem('cookie-consent') === 'all') {
    ladeBeitraege(band);
    return;
  }

  var hinweis = document.createElement('div');
  hinweis.className = 'insta-hinweis';
  hinweis.innerHTML =
    '<button type="button" class="btn btn-outline">Neueste Beiträge laden</button>' +
    '<p>Dabei werden Bilder von Instagram über den Dienst Behold abgerufen. ' +
    'Mehr dazu in der <a href="datenschutz.html">Datenschutzerklärung</a>.</p>';
  band.parentNode.insertBefore(hinweis, band.nextSibling);

  function los() {
    if (!hinweis.isConnected) return;
    hinweis.remove();
    ladeBeitraege(band);
  }
  hinweis.querySelector('button').addEventListener('click', los);
  document.addEventListener('cookie-consent-all', los);
});

function bewegeBand(band) {
  var pfeile = band.parentNode.querySelectorAll('.stimmen-arrow');
  var breite = function () { return band.querySelector('.insta-bild').offsetWidth + 12; };
  var maus = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var ruhig = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Handy und "Bewegung reduzieren": normales Wischen, Pfeile rollen weiter
  if (!maus || ruhig) {
    [-1, 1].forEach(function (r, i) {
      pfeile[i].addEventListener('click', function () { band.scrollBy({ left: r * breite(), behavior: ruhig ? 'auto' : 'smooth' }); });
    });
    return;
  }

  // Mit Maus: Die Bilder gleiten auf einer eigenen Schiene, Bruchteile von
  // Pixeln inklusive. So ruckelt auch langsames Tempo nicht.
  band.classList.add('insta-band--schiene');
  var TEMPO = 0.028;              // Pixel pro Millisekunde, etwa 28 px pro Sekunde
  var pos = 0, tempo = 0, wunsch = 0, sprung = null, laeuft = false, vorher = 0;

  function ende() { return Math.max(0, band.scrollWidth - band.clientWidth); }
  function setze() {
    pos = Math.max(0, Math.min(ende(), pos));
    band.style.setProperty('--schub', (-pos).toFixed(2) + 'px');
  }
  function schritt(t) {
    var dt = Math.min(40, t - vorher);
    vorher = t;
    if (sprung !== null) {
      pos += (sprung - pos) * (1 - Math.exp(-dt / 170));
      if (Math.abs(sprung - pos) < 0.4) { pos = sprung; sprung = null; }
    } else {
      tempo += (wunsch - tempo) * (1 - Math.exp(-dt / 420));
      pos += tempo * dt;
      if (wunsch > 0 && pos >= ende()) wunsch = -TEMPO;
      else if (wunsch < 0 && pos <= 0) wunsch = TEMPO;
    }
    setze();
    if (sprung === null && wunsch === 0 && Math.abs(tempo) < 0.0015) { tempo = 0; laeuft = false; return; }
    requestAnimationFrame(schritt);
  }
  function los() {
    if (laeuft) return;
    laeuft = true;
    vorher = performance.now();
    requestAnimationFrame(schritt);
  }
  band.addEventListener('mouseenter', function () { wunsch = TEMPO; los(); });
  band.addEventListener('mouseleave', function () { wunsch = 0; });
  [-1, 1].forEach(function (r, i) {
    pfeile[i].addEventListener('click', function () {
      tempo = 0;
      sprung = Math.max(0, Math.min(ende(), (sprung === null ? pos : sprung) + r * breite()));
      los();
    });
  });
  // Waagerechtes Wischen auf dem Trackpad
  band.addEventListener('wheel', function (e) {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    e.preventDefault();
    sprung = null;
    tempo = 0;
    pos += e.deltaX;
    setze();
  }, { passive: false });
  // Mit der Tastatur erreichtes Bild ins Blickfeld holen
  band.addEventListener('focusin', function (e) {
    band.scrollLeft = 0;
    var bild = e.target.closest('.insta-bild');
    if (!bild || !bild.matches(':focus-visible')) return;
    sprung = Math.max(0, Math.min(ende(), bild.offsetLeft - band.querySelector('.insta-bild').offsetLeft));
    los();
  });
  window.addEventListener('resize', setze);
  band.addEventListener('neu-geladen', function () { pos = 0; sprung = null; setze(); });
}

function ladeBeitraege(band) {
  if (band.dataset.loaded) return;
  band.dataset.loaded = 'true';

  fetch(IG_FEED_URL, { cache: 'no-store' })
    .then(function (res) {
      if (!res.ok) throw new Error('Feed nicht erreichbar');
      return res.json();
    })
    .then(function (data) {
      var posts = (data.posts || []).slice(0, IG_POST_COUNT);
      if (!posts.length) return;

      band.innerHTML = '';
      band.scrollLeft = 0;
      posts.forEach(function (post) {
        var groesse = post.sizes && (post.sizes.large || post.sizes.medium);
        var text = (post.prunedCaption || post.caption || '').split('\n')[0];
        var a = document.createElement('a');
        a.className = 'insta-bild';
        a.href = post.permalink;
        a.target = '_blank';
        a.rel = 'noopener';
        var img = document.createElement('img');
        img.src = groesse ? groesse.mediaUrl : (post.thumbnailUrl || post.mediaUrl);
        img.alt = text || 'Instagram-Beitrag von @marieyogaaa';
        img.loading = 'lazy';
        a.appendChild(img);
        band.appendChild(a);
      });
      band.dispatchEvent(new Event('neu-geladen'));
    })
    .catch(function () {
      // Bei Fehlern bleiben die eigenen Fotos mit Link zu Instagram stehen.
      delete band.dataset.loaded;
    });
}
