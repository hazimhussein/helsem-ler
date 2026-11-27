> **Merk for GitHub-utgaven:** Dette er den opprinnelige brukerveiledningen fra versjon 3. Der den omtaler `Legacy2025.gs` med 49 registreringer, gjelder det kun den tidligere private ZIP-pakken. GitHub-versjonen har en tom historikkmal; ingen personlige målinger følger med. Bruk `README.md` i prosjektroten for GitHub/clasp-oppsett.

# Helsemåler – mobiltilpasset webapp med Google Sheets og fremgangsbilder

**Versjon 3 — 27. november 2026.**

Dette er en ferdiglaget **Google Apps Script-webapp** med ett Google-regneark som datakilde. Den kan åpnes fra PC og mobil. Alle nye registreringer blir lagret i regnearket på Google Drive, og de er tilgjengelige i samme webapp på begge enheter.

## Dette kan du gjøre

- Legge inn og oppdatere **daglige data** (kalorier, makroer, søvn, energi, humør, koffein).
- Logge **vekt, midje, hofte, bryst, fettprosent, puls og blodtrykk**.
- Registrere **treningsøkter og øvelser**, samt slette feilføringer.
- Se et **dashboard** med vektgraf, 7-dagers glidende vektgjennomsnitt, kaloriinntak, midje og velvære.
- Justere egne **kalori-, protein- og vektmål** (valgfritt, nøytralt fremstilt).
- Bevare **49 historiske registreringer fra 2025** i eget ark, importert fra den tidligere Excel-filen.
- Legge til **fremgangsbilder** med dato, bildevinkel og valgfri kommentar, lagret i en separat privat Google Drive-mappe.
- Vise ett bilde for en bestemt dato, sammenligne to bilder **side ved side**, eller spille av bildene fra eldste til nyeste og laste ned en kort **MP4-/WebM-video** (etter nettleserstøtte).

## Ny installasjon (gjøres enklest på PC)

1. Åpne <https://script.google.com> med din **private Google-konto**.
2. Velg **New project / Nytt prosjekt**. Gi det navnet `Helsemåler`.
3. Bytt ut innholdet i `Code.gs` med hele innholdet fra den vedlagte filen `Code.gs`.
4. Opprett en ny **Script-fil** med navnet `Legacy2025` (uten `.gs` i navnefeltet) og lim inn `Legacy2025.gs`.
5. Opprett en ny **Script-fil** med navnet `Foto` og lim inn `Foto.gs`.
6. Opprett en ny **HTML-fil** med navnet `Index` og lim inn `Index.html`.
7. Lagre. Velg funksjonen `setup` øverst i Apps Script-editoren, og trykk **Run / Kjør**. Godkjenn tilganger til å opprette/redigere et Google Sheets-regneark. Funksjonen oppretter filen `Helsemåler — personlige data` i din Google Drive, fyller inn arkfaner, kopierer inn historikken fra 2025 og oppretter en **privat mappe for fremgangsbilder**. Google ber derfor om tillatelse til Drive i tillegg til Sheets. Du kan kjøre `setup` på nytt uten å overskrive eksisterende logger.
8. Velg **Deploy → New deployment → Web app**. Velg **Execute as: Me** og **Who has access: Only myself** (hvis alternativet finnes for kontoen din). Trykk **Deploy**. Åpne `Web app URL`.
9. Lagre URL-en som et bokmerke på PC og legg den til på mobilens startskjerm fra nettleserens delingsmeny. Logg inn på **samme Google-konto**.

**Viktig:** Ikke velg `Anyone`/`Alle` som tilgangsnivå for personlige helseopplysninger. Dersom `Only myself` ikke er tilgjengelig i kontoen din, bør du ikke publisere med en åpen lenke; velg en annen privat tilgangsløsning.

## Oppgradering fra versjon 1 eller 2 (uten å miste data)

1. Åpne det eksisterende Google Apps Script-prosjektet du allerede publiserte. **Ikke opprett et nytt prosjekt** hvis du vil fortsette med de samme dataene.
2. Erstatt innholdet i eksisterende `Code.gs` og `Index.html` med denne versjonen.
3. Behold `Legacy2025.gs`, og opprett **ny Script-fil `Foto`** med innholdet fra `Foto.gs`.
4. Lagre og kjør `setup()` igjen. Funksjonen lager **bare** bildeark og privat bildemappe hvis disse mangler. Dine eksisterende daglige-, kropps- og treningsdata beholdes. Godkjenn eventuelt nye Drive-tillatelser.
5. Gå til **Deploy → Manage deployments → Edit (blyant) → Version: New version → Deploy**. Gå deretter til din eksisterende app-URL og oppdater siden.
6. Fanen **Bilder** skal nå være synlig. Bilder fra telefonens galleri eller andre mapper importeres ikke automatisk; velg dem selv.

Ta gjerne en kopi av regnearket før du oppgraderer.

## Slik bruker du fremgangsbilder

1. Gå til **Bilder** og velg riktig **fotodato**, bildevinkel og bilde fra kamera/galleri. Angi valgfri kommentar, og trykk **Lagre bilde**.
2. I **Galleri** kan du filtrere på eksakt dato eller bildevinkel og åpne et bilde i stor visning.
3. I **Sammenlign** velger du de to bildene du vil se ved siden av hverandre; knappen **Bytt plass** snur rekkefølgen.
4. I **Film / tidslinje** velger du eventuelt bildevinkel og datoperiode samt sekunder per bilde. Trykk **Spill av** for forhåndsvisning eller **Last ned kort film** for å generere en lokal videofil. Bilder sorteres **eldst → nyest**. For mer enn 60 bilder brukes inntil 60 jevnt fordelte bilder fra valgt periode.
5. Hold nettleseren åpen og aktiv mens filmen eksporteres. Eksport krever nettleserstøtte for `canvas.captureStream()` og `MediaRecorder`; formatet kan være MP4 eller WebM. Om dette ikke virker på mobilen, prøv en oppdatert Chrome/Edge/Safari på PC.

**Fotoformat:** Nettleseren lager et optimalisert JPEG-bilde (maks ca. 1800 piksler på lengste side) og en liten forhåndsvisning. EXIF/GPS-metadata kopieres ikke til de lagrede JPEG-filene. Datoen velges manuelt, og appen beholder ikke originalfotoet. Noen nettlesere kan ikke lese HEIC direkte; konverter da til JPEG først.

**Sikkerhetskopi:** Google-regnearket inneholder **kun metadata** (dato, vinkel, kommentarer og fil-ID-er); selve bildene ligger i mappen `Helsemåler – private fremgangsbilder` i Google Drive. Ta backup av **både** regnearket og bildemappen. Slettede bilder sendes til Drive-papirkurven.

## Etter at du har publisert

- Alle nye målinger lagres i regnearket, mens fremgangsbilder lagres i en egen, privat Drive-mappe. Bildene synkroniseres også mellom mobil og PC via appen.
- Bruk fanen **Innstillinger** i appen til å åpne dataarket direkte i Google Sheets og ta sikkerhetskopi / eksportere til Excel.
- Data lagres på din egen Google-konto og behandles i Googles sky. Dette er derfor ikke en løsning med lokal-only lagring.
- Webappen trenger nett for å lagre og hente informasjon. Den er ikke ment for offline-registrering.
- Endringer i Apps Script-koden krever normalt at du oppdaterer eksisterende webapp-deployment til en ny versjon.
- Google Apps Script har kvoter/bruksvilkår, men denne løsningen er bygget for én persons vanlige loggføring.

## Om tidligere Excel-fil og OneDrive

Du kan fortsette å bruke `Helsemaler_2026_v2.xlsx` i OneDrive, men nye registreringer fra **denne** Google-webappen synkroniseres **ikke** automatisk til den eksisterende Excel-filen. Google Sheets blir den nye primære datakilden. Du kan laste ned Google-regnearket som Excel når du ønsker.

Ønsker du heller å beholde Excel som primærfil uten webapp, kan du laste den eksisterende `.xlsx`-filen opp til OneDrive og åpne samme fil via Excel-app på mobilen og Excel på PC med AutoSave på. Det er et enklere oppsett, men mobilregistreringen er mer tungvint.

## Personvern og sikkerhet

- Bruk bare webapp-tilgangen **Only myself**; ikke del regnearket offentlig.
- Aktiver tofaktorautentisering på Google-kontoen.
- Unngå å registrere detaljerte pasient- eller helseopplysninger om andre.
- Ta jevnlig en sikkerhetskopi fra Google Sheets.

## Feilsøking

- **Appen viser «Kjør setup()»**: Gå tilbake til Apps Script og kjør `setup` én gang.
- **Tilgang nektes**: Kontroller at webappen kjøres som `Me`, og at du er logget på riktig Google-konto. Flere Google-kontoer på mobilen kan noen ganger skape innloggingsproblemer.
- **En knapp reagerer ikke**: Kontroller at alle de fire filene `Code.gs`, `Legacy2025.gs`, `Foto.gs` og `Index.html` er limt inn fullstendig og lagret, og at deployment er oppdatert.
- **Kan ikke lagre bilder**: Kontroller at `Foto.gs` finnes, at du har kjørt `setup()` på nytt og godkjent Drive-tilgang, og at du har publisert en ny versjon.
- **HEIC-bilde vil ikke lastes**: Eksporter det som JPEG fra mobilen og forsøk igjen.
- **Video kan ikke eksporteres**: Nettleseren mangler relevant videoformat eller opptak fra canvas; prøv en annen oppdatert nettleser på PC.

Denne løsningen er et selvadministrert hobbyverktøy, ikke en verifisert medisinsk applikasjon.
