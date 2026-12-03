// Erzeugt einen privaten Link (#d=…), der Daten nur auf dem Gerät ankommen lässt (Teil nach # geht nie an den Server).
//   node tools/make-link.js <app-url>                      → komplette Stammdaten (daten/stammdaten.json)
//   node tools/make-link.js <app-url> <patch.json> ["Text"] → nur Ergänzungen (Wartungshistorie, km, Abbuchungstage …)
const fs = require('fs'), zlib = require('zlib'), path = require('path');
const [base = 'https://example.invalid/', patchFile, note] = process.argv.slice(2);
const payload = patchFile
  ? { v: 1, id: 'p' + Date.now().toString(36), patch: JSON.parse(fs.readFileSync(patchFile, 'utf8')), note }
  : { v: 1, id: 'p' + Date.now().toString(36), data: JSON.parse(fs.readFileSync(path.join(__dirname, '../daten/stammdaten.json'), 'utf8')) };
const code = 'z' + zlib.deflateRawSync(Buffer.from(JSON.stringify(payload)), { level: 9 }).toString('base64url');
console.log(base.replace(/#.*$/, '') + '#d=' + code);
