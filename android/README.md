# Helsemåler for Android (APK)

Denne mappen er en **enkel Android-launcher** til Helsemåler på Google Apps Script. Den installeres som en vanlig app med eget ikon i **appskuffen**. Ved åpning starter den din private webapp via **Chrome Custom Tabs**, som bruker innloggingen i din vanlige Android-nettleser. Dette er ikke en skjult/fullskjerms WebView-app; en liten nettlesertopplinje kan være synlig.

Ingen helseopplysninger, fremgangsbilder eller Google-tokens er lagret i Android-kildekoden. Første gang limer du inn din eksisterende Apps Script-URL (`https://script.google.com/macros/s/.../exec`), som lagres lokalt i appens private innstillinger. Appen tillater kun HTTPS-URL-er fra `script.google.com` med et publisert `/exec`-endepunkt.

## Bygg APK fra GitHub (anbefalt)

1. Last opp hele GitHub-prosjektet, inkludert `android/` og `.github/workflows/android-apk.yml`, til ditt **private GitHub-repository**.
2. Åpne **Actions → Bygg Android APK → Run workflow**. Ved push til `main` med Android-endringer starter byggingen også automatisk.
3. Når jobben er grønn, åpne jobbsammendraget og last ned artefakten **Helsemaler-Android-debug** (ZIP-fil).
4. Pakk ut ZIP-filen og overfør `app-debug.apk` til Android-telefonen.
5. Åpne APK-filen på telefonen og tillat *Installer ukjente apper* for den aktuelle filbehandleren hvis Android ber om det. Installer kun APK-er du selv har bygget fra ditt eget repository.
6. Start **Helsemåler** fra appskuffen. Lim inn URL fra **Apps Script → Deploy → Manage deployments → Web app URL**, og trykk **Åpne Helsemåler**.

Chrome bør være installert og logget inn på samme Google-konto som har tilgang til den private Apps Script-appen. Hvis det er flere Google-kontoer på telefonen, kan det hende du må velge riktig konto i nettleseren.

> **Viktig:** Dette er et kodeprosjekt med GitHub-basert APK-bygging, ikke en allerede ferdigbygget APK. Første APK må genereres av GitHub Actions eller Android Studio.

## Bygg lokalt fra PC

1. Installer [Android Studio](https://developer.android.com/studio) med Android SDK 35 og JDK 17.
2. Velg **Open** i Android Studio, og åpne **`android/`**, ikke rotmappen for webappen.
3. La Gradle synkronisere prosjektet, og velg **Build → Build Bundle(s) / APK(s) → Build APK(s)**.
4. APK ligger i `android/app/build/outputs/apk/debug/app-debug.apk`.

Byggeverktøy: Android Gradle Plugin 8.11.1, Gradle 8.13, JDK 17, AndroidX Browser 1.9.0.

### Stabil signering (valgfritt, anbefales hvis Android-koden skal oppdateres ofte)

GitHub Actions bygger alltid en debug-APK, som signeres med runnerens midlertidige debug-nøkkel. Neste bygg kan derfor ha en annen signatur. Da kan Android kreve at den gamle appen **avinstalleres** før ny APK kan installeres (innstillingen med URL må da tastes inn igjen; Google Sheets/Drive-data forblir uendret).

For å få APK-er som kan installeres som oppdateringer, lag en **egen stabil release-keystore** én gang på din egen PC:

```sh
keytool -genkeypair -v -keystore helsemaler-release.jks -alias helsemaler -keyalg RSA -keysize 3072 -validity 10000
```

Ta en **kryptert sikkerhetskopi** av keystore-filen og passordet på et sikkert sted. En tapt nøkkel kan hindre fremtidige oppdateringer av samme appinstallasjon.

I privat GitHub-repository: **Settings → Secrets and variables → Actions → New repository secret**. Opprett:

- `ANDROID_KEYSTORE_BASE64`: Base64-kodet innhold av `.jks`-filen (én linje). Linux/macOS: `base64 -w0 helsemaler-release.jks` (macOS: `base64 < helsemaler-release.jks | tr -d '\n'`). PowerShell: `[Convert]::ToBase64String([IO.File]::ReadAllBytes((Resolve-Path .\helsemaler-release.jks)))`.
- `ANDROID_KEYSTORE_PASSWORD`: keystore-passordet.
- `ANDROID_KEY_ALIAS`: `helsemaler` eller aliaset du valgte.
- `ANDROID_KEY_PASSWORD`: nøkkelpassordet.

Når alle fire er registrert, vil workflowen i tillegg produsere **Helsemaler-Android-release**, som inneholder en stabilt signert `app-release.apk`. Installer helst release-APK-en fra starten om du vil beholde den installert gjennom fremtidige Android-oppdateringer. **Ikke** commit `.jks`-filen eller passordene til GitHub.

## Hvordan oppdateringer fungerer

- **Endringer i Google Apps Script-koden**: Publiser en ny versjon til **samme Google Apps Script-deployment**. Android-appen vil åpne den oppdaterte webappen automatisk neste gang; ingen ny APK er nødvendig.
- **Endringer i Android-launcheren**: Bygg ny APK fra GitHub Actions. For oppdatering over eksisterende installasjon må `versionCode` i `android/app/build.gradle` økes og samme release-signatur brukes.

## Sikkerhet og begrensninger

- Google Sheets/Drive er fortsatt den eneste datalagringen for målinger/bilder; Android-appen lagrer kun webapp-lenken lokalt på telefonen.
- Ingen `WebView` brukes, ingen Google-passord eller OAuth-tokens er synlig for Android-appen. Nettleseren håndterer pålogging.
- Appen er ikke publisert i Google Play; Android kan vise en installasjonsadvarsel ved sideloading.
- Chrome Custom Tabs har normalt en liten nettlesertopplinje og trenger nettilgang. Dette er **ikke** en offline-app.
- Den eksisterende Apps Script-webappens tilgang må fortsatt være **Only myself**, og bilder må forbli private.
- Det er ikke utført faktisk installasjonstest på en fysisk Android-telefon i denne leveransen.

## Feilsøking

**«Appen kan ikke installeres»**: Sjekk om en gammel Helsemåler-APK er installert med en annen signatur; avinstaller gammel APK, eller bruk signert release-bygg med samme nøkkel som før.

**Appen åpner Google innlogging i stedet for Helsemåler**: Åpne URL i Chrome og kontroller at du er logget inn med riktig Google-konto. Kontroller at webappen er publisert som `/exec`, ikke en `.../dev`-URL.

**Ingen Chrome / nettleser**: Installer Chrome eller en Android-nettleser som støtter Custom Tabs.
