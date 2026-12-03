// Verschlüsselte Dateien (Fotos/PDFs deiner Unterlagen). Der Server sieht nur verschlüsselte Bytes.
const { put, get, del } = require('@vercel/blob');

module.exports = async (req, res) => {
  const id = String((req.query && req.query.id) || ''), f = String((req.query && req.query.f) || '');
  if (!/^[0-9a-f]{32}$/.test(id) || !/^[a-z0-9-]{4,40}$/.test(f)) { res.statusCode = 400; return res.end('Ungültige Anfrage'); }
  const path = `files/${id}/${f}.bin`;
  res.setHeader('Cache-Control', 'no-store');
  try {
    if (req.method === 'POST') {
      const body = Buffer.isBuffer(req.body) ? req.body : typeof req.body === 'string' ? Buffer.from(req.body, 'binary') : null;
      if (!body || body.length < 28 || body.length > 4400000) { res.statusCode = 400; return res.end('Ungültige Datei'); }
      await put(path, body, { access: 'private', addRandomSuffix: false, allowOverwrite: true, contentType: 'application/octet-stream' });
      return res.end('ok');
    }
    if (req.method === 'DELETE') { try { await del(path); } catch (e) {} return res.end('ok'); }
    if (req.method !== 'GET') { res.statusCode = 405; return res.end(); }
    const r = await get(path, { access: 'private', useCache: false });
    if (!r) { res.statusCode = 404; return res.end(); }
    res.setHeader('Content-Type', 'application/octet-stream');
    return res.end(Buffer.from(await new Response(r.stream).arrayBuffer()));
  } catch (e) {
    res.statusCode = 500; return res.end('Fehler');
  }
};
