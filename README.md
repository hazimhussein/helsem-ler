# Helsemåler 🏋️ — privat webapp for helse og trening

En mobiltilpasset **Google Apps Script**-webapp for å registrere kroppsvekt, kroppsmål, kalorier, makroer, søvn, trening og fremgangsbilder. Felles data ligger i **Google Sheets** og bilder i en privat **Google Drive**-mappe. Appen fungerer i mobil- og PC-nettleser.

> **Viktig:** Dette GitHub-prosjektet inneholder kun appkode. Dine faktiske helseopplysninger, fremgangsbilder, Google-tokens og historiske registreringer skal **aldri** legges i GitHub, heller ikke i et privat repository. Opprett et **privat** repository.

## Funksjoner

- Daglig registrering av kalorier, makronæringsstoffer, søvn, energi, humør og koffein
- Kroppsmål: vekt, midje, hofte, bryst, fettprosent, puls og blodtrykk
- Treningslogg for øvelser, sett, repetisjoner og belastning
- Dashboard med vekttrend og 7-dagers glidende gjennomsnitt
- Redigerbare mål i Innstillinger
- Fremgangsbilder med dato, vinkel, galleri og sammenligning side ved side
- Tidslinje med avspilling og videoeksport (MP4/WebM, avhengig av nettleser)

## Prosjektstruktur

```text
Helsemaler_GitHub/
├── .github/workflows/
│   ├── checks.yml           # Kodekontroll på hver PR / main
│   └── deploy.yml           # Manuell eller automatisk oppdatering til Google
├── scripts/
│   ├── check.mjs            # Lokal syntaks- og personvernkontroll
│   └── validate-clasp.mjs   # Validerer clasp-config uten å logge hemmeligheter
├── src/
│   ├── Code.gs              # API, datalagring og setup()
│   ├── Foto.gs              # Private fremgangsbilder på Drive
│   ├── Legacy2025.gs        # TOM historikkmal (ingen private data i GitHub)
│   ├── Index.html           # Mobilgrensesnitt og diagrammer
│   └── appsscript.json      # Privat tilgang, kjøring som eier
├── .clasp.example.json     # Eksempel; kopiér til .clasp.json lokalt
├── .gitignore
├── package.json
└── README.md
```

## Oppsett første gang

### 1. Google Apps Script

1. Logg på Google-kontoen din og åpne [Apps Script](https://script.google.com).
2. **Har du allerede webappen?** Bruk **samme Apps Script-prosjekt**, ikke opprett et nytt. Script ID ligger under **Project Settings → Script ID**. Ta gjerne en sikkerhetskopi av koden og Google-regnearket først.
3. **Har du ikke opprettet noe prosjekt?** Opprett et nytt, tomt Apps Script-prosjekt og kopier Script ID derfra.
4. Åpne [Apps Script User Settings](https://script.google.com/home/usersettings) og slå på **Google Apps Script API**.
5. Ha [Node.js 22+](https://nodejs.org/) og Git installert på PC.

### 2. Koble kildekoden til Google med clasp

Åpne terminalen i prosjektmappen (PowerShell, Terminal eller VS Code):

```bash
npm install
npx clasp login
```

Første `npm install` oppretter også en `package-lock.json`; legg den gjerne til i GitHub for mer reproduserbare bygg.

Kopiér `.clasp.example.json` til **`.clasp.json`** og erstatt `scriptId` med **Script ID fra din eksisterende app**, mens `rootDir` fortsatt skal være `src`:

```json
{
  "scriptId": "DIN_SCRIPT_ID_HER",
  "rootDir": "src"
}
```

Kontroller at filene kan parses:

```bash
npm run check
```

Deretter send kodefilene til Google:

```bash
npx clasp push
```

**OBS:** `clasp push` erstatter Apps Script-prosjektets kildefiler, men sletter ikke målingene i Google Sheets eller private bilder på Drive. Det er viktig å velge **riktig Script ID**. Ikke rediger appkoden parallelt i Apps Script-editoren etter at GitHub brukes som kilde.

### 3. Første publisering og setup

- Åpne prosjektet på `script.google.com`, kjør funksjonen `setup()` og godkjenn Sheets- og Drive-tilgang. Hvis du allerede har kjørt `setup()` på samme prosjekt, er det normalt ikke nødvendig å gjøre det på nytt. Funksjonen er laget for å bevare eksisterende data.
- Velg **Deploy → New deployment → Web app** hvis du aldri har publisert, eller **Deploy → Manage deployments** hvis webappen allerede finnes.
- Bruk **Execute as: Me** og **Who has access: Only myself**. Kontroller tilgangen før du legger inn private helsebilder.
- Notér **Deployment ID** fra *Manage deployments*; dette er **ikke** Script ID.

> `src/appsscript.json` angir også privat tilgang (`MYSELF`) og kjøring som eier (`USER_DEPLOYING`). Ikke endre dette til `ANYONE` eller `ANYONE_ANONYMOUS`.

## Legg prosjektet på GitHub

Opprett et **Private repository** på [github.com/new](https://github.com/new). Ikke velg «Add README» der, fordi README allerede er inkludert. Kjør i prosjektmappen:

```bash
git init
git branch -M main
git add .
git status
git commit -m "Initial commit: Helsemåler webapp"
git remote add origin <Github repository linken>
git push -u origin main
```

**Sjekk `git status` før commit.** `.clasp.json`, `.clasprc.json`, bilder og private historikkfiler skal ikke være blant filene som legges til. Dersom personopplysninger ved et uhell ble committed, er det **ikke** tilstrekkelig å slette filen i neste commit; de kan fortsatt ligge i Git-historikken. Da må du rydde historikken og eventuelt rotere eksponerte nøkler.

## Oppdater Google-webappen fra GitHub (GitHub Actions)

Det er opprettet to workflows:

- `checks.yml` tester koden på pull requests og push til `main`.
- `deploy.yml` kan kjøres manuelt fra **GitHub → Actions → Publiser Google Apps Script → Run workflow**. Når du velger å aktivere automatikk, publiserer den også ved nye commits til `main`.

### 1. Opprett tre GitHub Actions Secrets

Gå til **Repository → Settings → Secrets and variables → Actions → Secrets → New repository secret** og legg inn:

| Navn | Verdi |
| --- | --- |
| `CLASPRC_JSON` | **Hele innholdet** i `~/.clasprc.json` fra PC-en der du kjørte `npx clasp login`. *Dette er en sensitiv Google OAuth-credential.* |
| `CLASP_JSON` | Innholdet i din lokale `.clasp.json` med `scriptId` og `rootDir: src` |
| `DEPLOYMENT_ID` | Deployment ID for **den eksisterende webappen**, hentet fra Apps Script → Manage deployments |

> **Sikkerhet:** `CLASPRC_JSON` gir tilgang til Google Apps Script med rettighetene du har godkjent. Det må aldri ligge i kildekoden, i commit-loggen eller publiseres i diskusjoner. GitHub Secrets er heller ikke en risikofri sikkerhetsgaranti: kode som kjører i workflow kan bruke legitimasjonen. Begrens hvem som kan endre `main` og workflows, og aktiver tofaktorautentisering. Roter credential ved mistanke om lekkasje.

### 2. Test en manuell deploy fra GitHub

Velg **Actions → Publiser Google Apps Script → Run workflow**. Workflowen vil:

1. Kjøre syntaks- og personvernkontroller.
2. Overføre `src/` til **samme Apps Script-prosjekt** med `clasp push --force`.
3. Oppdatere **eksisterende Deployment ID** med en ny versjon via `clasp create-deployment --deploymentId ...`.

Da skal **URL-en til eksisterende webapp forbli den samme**. En `push` uten etterfølgende versjonert publisering oppdaterer normalt bare prosjektets kildekode, ikke den publiserte `/exec`-appen.

### 3. Skru på automatisk deploy ved push til main

Gå til **Settings → Secrets and variables → Actions → Variables → New repository variable** og opprett:

```text
ENABLE_DEPLOY = true
```

Da vil enhver ny commit til `main` utløse automatisk oppdatering. Uten denne variabelen kan du fortsatt publisere manuelt fra GitHub Actions. **Jeg anbefaler å teste manuell deploy før du aktiverer automatikk.**

### Lokal oppdatering (uten GitHub Actions)

```bash
npm run check
npx clasp push
npx clasp create-deployment --deploymentId DIN_DEPLOYMENT_ID --description "Ny versjon"
```

## Historikk og data – viktig forskjell

`src/Legacy2025.gs` har **ingen historiske målinger**, bevisst. Hvis historikken **allerede er importert i Google Sheets**, vil den forbli der når du oppdaterer webapp-koden. Det samme gjelder fremgangsbilder på Drive.

Ved **helt ny installasjon** blir historikkarket opprettet, men de gamle radene importeres ikke automatisk. Ønsker du å importere dem, kan du gjøre det privat direkte til Google Sheets fra din tidligere versjon, eller via en lokal midlertidig fil som **ikke** sjekkes inn i GitHub. Du finner mer om bruk av originalappen i `docs/BRUKERVEILEDNING.md`.

## Personvern, sikkerhetskopi og begrensninger

- Opprett **privat** GitHub-repository og hold **alle faktiske helseopplysninger og bilder utenfor Git**.
- Webappens tilgang må forbli **Only myself**. Hvis denne innstillingen ikke tilbys på kontoen din, ikke bruk offentlig deling som erstatning.
- Bruk Google-kontoens 2FA, gjerne også GitHubs 2FA.
- Ta sikkerhetskopi av **både Google Sheets-regnearket og Drive-mappen med bilder**.
- Webappen bruker nett, ikke offline-modus. Den er ikke et medisinsk godkjent verktøy.
- Lokale filer, GitHub-workflows og syntaks er validert, men GitHub Actions og Google-publisering må testes med din egen konto.

## Dokumentasjon

- [Google Apps Script + clasp](https://developers.google.com/apps-script/guides/clasp)
- [clasp på GitHub](https://github.com/google/clasp)
- [GitHub Actions Secrets](https://docs.github.com/en/actions/security-for-github-actions/security-guides/using-secrets-in-github-actions)
- [Google Apps Script webapp](https://developers.google.com/apps-script/guides/web)
- `docs/BRUKERVEILEDNING.md` — instruksjoner fra versjon 3 for daglig bruk og feilsøking


---

## 📱 Android-app (installerbar APK)

Prosjektet inneholder en Android-app i [`android/`](android/README.md). Den gir deg et **Helsemåler-ikon i Android-appskuffen**, og åpner Google Apps Script-webappen gjennom Chrome Custom Tabs. Det gir sikker Google-pålogging via vanlig nettleser, uten å flytte helsebilder eller Google-passord til APK-filen.

**Slik får du APK-filen:** I GitHub går du til **Actions → Bygg Android APK → Run workflow**. Last ned **Helsemaler-Android-debug** fra ferdig jobb og installer `app-debug.apk` på mobilen. Ved første åpning limer du inn din private `/exec`-lenke fra Google Apps Script.

Endringer i webappen synkroniseres fortsatt via `deploy.yml`; Android-appen trenger ingen ny installasjon når bare HTML-/Apps Script-koden oppdateres. Ved native Android-oppdateringer anbefales stabil release-signering. Les [full Android-veiledning](android/README.md) om installasjon, signering og feilsøking.

**Merk:** APK-en må bygges via GitHub Actions eller Android Studio.
