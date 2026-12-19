var GTM_ID   = 'GTM-XXXXXXX';
var PIXEL_ID = 'XXXXXXXXXXXXXXXXX';

// Das Banner erscheint nur, wenn es etwas zu entscheiden gibt, also sobald oben
// eine echte Tracking-ID steht. Der Instagram-Feed braucht keine Zustimmung, er
// läuft über die eigene Website (api/instagram.js).
// Vor dem Einschalten: Datenschutzerklärung (Abschnitte 2, 7 und 10) ergänzen.
var BRAUCHT_ZUSTIMMUNG = GTM_ID !== 'GTM-XXXXXXX' || PIXEL_ID !== 'XXXXXXXXXXXXXXXXX';

document.addEventListener('DOMContentLoaded', function () {
  // Footer-Link "Cookies": Einstellungen jederzeit öffnen
  document.querySelectorAll('.cookie-settings-link').forEach(function (link) {
    link.onclick = BRAUCHT_ZUSTIMMUNG ? showCookieBanner : zeigeCookieInfo;
  });
  if (!BRAUCHT_ZUSTIMMUNG) return;

  var consent = localStorage.getItem('cookie-consent');
  if (consent === 'all')       { loadTracking(); return; }
  if (consent === 'necessary') { return; }
  showCookieBanner();
});

// Solange kein Tracking läuft, gibt es nichts auszuwählen. Das steht hier ehrlich so,
// statt Schalter ohne Wirkung zu zeigen.
function zeigeCookieInfo() {
  if (document.getElementById('cookie-banner')) return;
  var ausloeser = document.activeElement;
  var banner = document.createElement('div');
  banner.id = 'cookie-banner';
  banner.className = 'cb-info';
  banner.setAttribute('role', 'dialog');
  banner.setAttribute('aria-labelledby', 'cb-titel');
  banner.innerHTML =
    '<div id="cb-text">' +
      '<p class="cb-title" id="cb-titel">Cookie-Einstellungen</p>' +
      '<p>Diese Website setzt zurzeit keine Cookies, du musst also nichts auswählen. Sollte sich das ändern, frage ich dich hier vorher.</p>' +
      '<a href="datenschutz.html">Datenschutzerklärung</a>' +
    '</div>' +
    '<div id="cb-btns"><button type="button" id="cb-accept">Schließen</button></div>';
  document.body.appendChild(banner);
  function zu() {
    banner.remove();
    document.removeEventListener('keydown', taste);
    if (ausloeser) ausloeser.focus({ preventScroll: true });
  }
  function taste(e) { if (e.key === 'Escape') zu(); }
  document.addEventListener('keydown', taste);
  document.getElementById('cb-accept').onclick = zu;
  document.getElementById('cb-accept').focus({ preventScroll: true });
}

function showCookieBanner() {
  if (document.getElementById('cookie-banner')) return;

  var banner = document.createElement('div');
  banner.id = 'cookie-banner';
  banner.innerHTML =
    '<div id="cb-text">' +
      '<p class="cb-title">Datenschutz</p>' +
      '<p>Ich möchte mit Cookies messen, wie meine Website genutzt wird. Du entscheidest selbst.</p>' +
      '<a href="datenschutz.html">Datenschutzerklärung</a>' +
    '</div>' +
    '<div id="cb-btns">' +
      '<button type="button" id="cb-necessary">Nur notwendige</button>' +
      '<button type="button" id="cb-accept">Alle akzeptieren</button>' +
    '</div>';

  document.body.appendChild(banner);

  document.getElementById('cb-accept').onclick = function () {
    localStorage.setItem('cookie-consent', 'all');
    banner.remove();
    loadTracking();
  };

  document.getElementById('cb-necessary').onclick = function () {
    var hadConsent = localStorage.getItem('cookie-consent') === 'all';
    localStorage.setItem('cookie-consent', 'necessary');
    banner.remove();
    // Bereits geladenes Tracking wieder entfernen
    if (hadConsent) location.reload();
  };
}

function loadTracking() {
  if (GTM_ID && GTM_ID !== 'GTM-XXXXXXX') {
    (function(w,d,s,l,i){
      w[l]=w[l]||[];
      w[l].push({'gtm.start': new Date().getTime(), event:'gtm.js'});
      var f=d.getElementsByTagName(s)[0],
          j=d.createElement(s),
          dl=l!='dataLayer'?'&l='+l:'';
      j.async=true;
      j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;
      f.parentNode.insertBefore(j,f);
    })(window,document,'script','dataLayer',GTM_ID);
  }

  if (PIXEL_ID && PIXEL_ID !== 'XXXXXXXXXXXXXXXXX') {
    !function(f,b,e,v,n,t,s){
      if(f.fbq)return;n=f.fbq=function(){n.callMethod?
      n.callMethod.apply(n,arguments):n.queue.push(arguments)};
      if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
      n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;
      s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)
    }(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
    fbq('init', PIXEL_ID);
    fbq('track', 'PageView');
  }
}
