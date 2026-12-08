// Erzeugt private Links. Der Teil nach # wird nie an den Server gesendet.
//   node tools/make-link.js <app-url> [patch.json] ["Bestätigungstext"]            → langer Link (#d=…)
//   DROP=1 node tools/make-link.js <app-url> [patch.json] ["Bestätigungstext"]     → kurzer Link (#k=id.schlüssel)
//     gibt zusätzlich die Ablage-URL aus (verschlüsselter Datensatz, mit DROP_TOKEN hochladen).
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const [base = 'https://example.invalid/', patchFile, note] = process.argv.slice(2);
const payload = { v: 2, id: 'p' + Date.now().toString(36), data: JSON.parse(fs.readFileSync(path.join(__dirname, '../daten/stammdaten.json'), 'utf8')) };
if (patchFile) payload.patch = JSON.parse(fs.readFileSync(patchFile, 'utf8'));
if (note) payload.note = note;
const root = base.replace(/#.*$/, '');
if (!process.env.DROP) { console.log(root + '#d=j' + Buffer.from(JSON.stringify(payload)).toString('base64url')); process.exit(0); }
const key = crypto.randomBytes(32), iv = crypto.randomBytes(12), id = crypto.randomBytes(12).toString('base64url');
const c = crypto.createCipheriv('aes-256-gcm', key, iv);
const ct = Buffer.concat([c.update(JSON.stringify(payload)), c.final(), c.getAuthTag()]);
const blob = Buffer.concat([iv, ct]).toString('base64url');
console.log(JSON.stringify({ link: root + '#k=' + id + '.' + key.toString('base64url'), upload: root + 'api/drop?id=' + id + '&t=' + (process.env.DROP_TOKEN || 'TOKEN') + '&c=' + blob, size: blob.length }));
