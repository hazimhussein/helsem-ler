import { readFileSync } from 'node:fs';
const c = JSON.parse(readFileSync('.clasp.json', 'utf8'));
if (!c.scriptId || c.scriptId.includes('BYTT_UT') || c.rootDir !== 'src') {
  throw new Error('CLASP_JSON må inneholde ekte scriptId og rootDir=src.');
}
const auth = JSON.parse(readFileSync(`${process.env.HOME}/.clasprc.json`, 'utf8'));
if (!auth || typeof auth !== 'object' || !Object.keys(auth).length) {
  throw new Error('CLASPRC_JSON virker ikke gyldig.');
}
console.log('OK: clasp-konfigurasjonen er klar (ID og tokens vises ikke).');
