import { readFileSync, existsSync } from 'node:fs';
import { Script } from 'node:vm';
import { join } from 'node:path';

const required = ['Code.gs', 'Foto.gs', 'Legacy2025.gs', 'Index.html', 'appsscript.json'];
for (const name of required) {
  const path = join('src', name);
  if (!existsSync(path)) throw new Error(`Mangler ${path}`);
}
for (const name of required.filter(n => n.endsWith('.gs'))) {
  new Script(readFileSync(join('src', name), 'utf8'), { filename: name });
}
const html = readFileSync('src/Index.html', 'utf8');
const scripts = [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)];
if (!scripts.length) throw new Error('Fant ingen inline JavaScript i Index.html');
for (const [idx, match] of scripts.entries()) {
  new Script(match[1], { filename: `Index.html script ${idx + 1}` });
}
const manifest = JSON.parse(readFileSync('src/appsscript.json', 'utf8'));
if (manifest.webapp?.access !== 'MYSELF' || manifest.webapp?.executeAs !== 'USER_DEPLOYING') {
  throw new Error('Webappen må være privat (MYSELF og USER_DEPLOYING).');
}
const history = readFileSync('src/Legacy2025.gs', 'utf8');
if (!/const HM_HISTORY_ROWS\s*=\s*\[\s*\]/.test(history)) {
  throw new Error('Historikk skal ikke inneholde private målinger i GitHub.');
}
console.log('OK: Apps Script-kode, HTML-JavaScript, manifest og tom historikk er kontrollert.');
