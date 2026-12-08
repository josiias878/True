// Erzeugt einen privaten Link (#d=…). Der Teil nach # wird nie an den Server gesendet.
// Enthält immer die Stammdaten (für ein neues Gerät/Browser) und optional einen Patch (Ergänzungen).
//   node tools/make-link.js <app-url> [patch.json] ["Bestätigungstext"]
// Kodierung: unkomprimiertes Base64-JSON (Präfix j) – funktioniert in jedem Browser ohne Entpacken.
const fs = require('fs'), path = require('path');
const [base = 'https://example.invalid/', patchFile, note] = process.argv.slice(2);
const payload = { v: 2, id: 'p' + Date.now().toString(36), data: JSON.parse(fs.readFileSync(path.join(__dirname, '../daten/stammdaten.json'), 'utf8')) };
if (patchFile) payload.patch = JSON.parse(fs.readFileSync(patchFile, 'utf8'));
if (note) payload.note = note;
const code = 'j' + Buffer.from(JSON.stringify(payload)).toString('base64url');
console.log(base.replace(/#.*$/, '') + '#d=' + code);
