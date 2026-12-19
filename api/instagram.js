// Instagram-Beiträge über die eigene Website ausliefern (Vercel Function).
// Nur dieser Server spricht mit Behold. Der Browser der Besucher verbindet sich
// ausschließlich mit der eigenen Domain, es geht keine IP-Adresse an Behold.
//
//   /api/instagram             Liste der neuesten Beiträge
//   /api/instagram?bild=<id>   Bild eines Beitrags aus dieser Liste

var FEED_URL = 'https://feeds.behold.so/Obnzxd1GsCsK3oDGQv4c';
var BILD_HOST = 'behold.pictures';
var MAX_BEITRAEGE = 12;
var FEED_ALTER = 30 * 60 * 1000;

var merker = { zeit: 0, beitraege: null };

async function holeBeitraege() {
  if (merker.beitraege && Date.now() - merker.zeit < FEED_ALTER) return merker.beitraege;
  var antwort = await fetch(FEED_URL, { signal: AbortSignal.timeout(8000) });
  if (!antwort.ok) throw new Error('Feed: Status ' + antwort.status);
  var daten = await antwort.json();
  merker = { zeit: Date.now(), beitraege: (daten.posts || []).slice(0, MAX_BEITRAEGE) };
  return merker.beitraege;
}

function bildAdresse(beitrag) {
  var groesse = beitrag.sizes && (beitrag.sizes.large || beitrag.sizes.medium);
  if (!groesse || !groesse.mediaUrl) return null;
  var url = new URL(groesse.mediaUrl);
  return url.protocol === 'https:' && url.hostname === BILD_HOST ? url.href : null;
}

module.exports = async function (req, res) {
  try {
    var id = new URL(req.url, 'http://localhost').searchParams.get('bild');
    var beitraege = await holeBeitraege();

    if (id === null) {
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.setHeader('Cache-Control', 'public, max-age=300, s-maxage=1800, stale-while-revalidate=86400');
      res.end(JSON.stringify({
        posts: beitraege.filter(bildAdresse).map(function (b) {
          return {
            permalink: b.permalink,
            text: (b.prunedCaption || b.caption || '').split('\n')[0],
            bild: '/api/instagram?bild=' + encodeURIComponent(b.id)
          };
        })
      }));
      return;
    }

    var beitrag = beitraege.find(function (b) { return String(b.id) === id; });
    var adresse = beitrag && bildAdresse(beitrag);
    if (!adresse) {
      res.statusCode = 404;
      res.end();
      return;
    }
    var bild = await fetch(adresse, { signal: AbortSignal.timeout(8000) });
    var typ = bild.headers.get('content-type') || '';
    if (!bild.ok || !/^image\//.test(typ)) throw new Error('Bild: Status ' + bild.status);
    res.setHeader('Content-Type', typ);
    res.setHeader('Cache-Control', 'public, max-age=86400, s-maxage=2592000');
    res.end(Buffer.from(await bild.arrayBuffer()));
  } catch (fehler) {
    console.error(fehler);
    res.statusCode = 502;
    res.setHeader('Cache-Control', 'no-store');
    res.end();
  }
};
