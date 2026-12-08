// Kurze private Links: hinterlegt einen VERSCHLÜSSELTEN Datensatz (AES-GCM). Den Schlüssel kennt nur der Link (#k=…),
// er wird nie an den Server gesendet. Ablegen nur mit DROP_TOKEN (nur Claude), Abholen mit der zufälligen ID.
const { put, get } = require('@vercel/blob');
module.exports = async (req, res) => {
  const q = req.query || {}, id = String(q.id || '');
  res.setHeader('Cache-Control', 'no-store'); res.setHeader('X-Robots-Tag', 'noindex');
  if (!/^[A-Za-z0-9_-]{12,40}$/.test(id)) { res.statusCode = 400; return res.end('Ungültige Anfrage'); }
  const path = `drop/${id}.txt`;
  try {
    const body = req.method === 'POST' ? (typeof req.body === 'string' ? req.body : Buffer.isBuffer(req.body) ? req.body.toString('utf8') : '') : '';
    if (q.c || req.method === 'POST') {
      if (!process.env.DROP_TOKEN || q.t !== process.env.DROP_TOKEN) { res.statusCode = 403; return res.end('Nicht erlaubt'); }
      const c = String(q.c || body).trim();
      if (c.length > 400000 || !/^[A-Za-z0-9_-]+$/.test(c)) { res.statusCode = 400; return res.end('Ungültige Daten'); }
      await put(path, c, { access: 'private', addRandomSuffix: false, allowOverwrite: true, contentType: 'text/plain' });
      return res.end('ok');
    }
    const r = await get(path, { access: 'private', useCache: false });
    if (!r) { res.statusCode = 404; return res.end('Nicht gefunden'); }
    res.setHeader('Content-Type', 'text/plain');
    return res.end(await new Response(r.stream).text());
  } catch (e) { res.statusCode = 500; return res.end('Fehler'); }
};
