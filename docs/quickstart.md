# OLEA lokal starten

Diese Anleitung zeigt, wie du OLEA unter Windows aus dem Repository auscheckst, einen Android-Development-Build erstellst und ihn im Emulator startest.

## Voraussetzungen für Android

- Git, Node.js und Yarn Classic. Die vom Repository vorgesehene Yarn-Version
  steht in der [`package.json`](../package.json) unter `packageManager`.
- Java JDK, Android Studio, Android SDK Platform-Tools und ein
  eingerichteter Android-Emulator.
- Richte das Android SDK passend zur Expo-SDK-Version deines Checkouts ein. Diese findest du in der
  [`package.json` der OLEA-App](../apps/app-olea/package.json).
  [Expo-SDK-Anforderungen](https://docs.expo.dev/versions/latest/#support-for-android-and-ios-versions)

Die Einrichtung von Java, SDK und Emulator beschreibt die [Android-Studio-Anleitung von Expo](https://docs.expo.dev/workflow/android-studio-emulator/).

Starte den Emulator in Android Studio. Prüfe in PowerShell mit `adb devices -l`, ob er mit dem Status `device` erscheint. Falls ADB `offline` meldet, starte den Emulator im Device Manager mit **Cold Boot Now** neu und prüfe die Verbindung erneut.

## Repository klonen und Abhängigkeiten installieren

Öffne PowerShell in einem lokalen Ordner mit kurzem Dateipfad. Die Abhängigkeiten werden im Stammverzeichnis des Repositorys installiert.

```powershell
git clone --branch develop https://github.com/tuc-urz/olea.git olea-quickstart
Set-Location .\olea-quickstart
yarn.cmd install --frozen-lockfile
```

## Android-Build erstellen und starten

Wechsle vom Stammverzeichnis in die öffentliche OLEA-App.

```powershell
Set-Location .\apps\app-olea
$env:VARIANT = "development"
yarn.cmd android
```

Expo erzeugt beim ersten Build das Android-Projekt, installiert den Development-Build im Emulator und startet Metro. Sobald die OLEA-Startseite erscheint, ist der Schnellstart erfolgreich. Falls das Expo-Entwicklermenü beim ersten Start eingeblendet wird, schließe es über **Continue**.

Für spätere Sitzungen mit demselben installierten Build genügt für Änderungen am JavaScript-Code der Metro-Start aus `apps/app-olea`:

```powershell
$env:VARIANT = "development"
yarn.cmd start
```

Öffne danach den installierten OLEA-Development-Build. Bei Änderungen an nativen Abhängigkeiten oder Expo-Konfigurationsplugins ist ein neuer Android-Build erforderlich. [Lokale Development-Builds mit Expo](https://docs.expo.dev/guides/local-app-development/)

## Hinweise zum ersten Build

- Unter Windows kann CMake lange Pfade melden. Der geprüfte Build lief trotz der Warnung durch. Bricht ein Build mit einem Pfadfehler ab, verwende einen kürzeren Pfad für den Checkout.

## iOS

Für einen lokalen iOS-Build benötigst du macOS mit Xcode und einen eingerichteten iOS-Simulator. Das Repository stellt im App-Ordner ein `ios`-Skript für `expo run:ios` bereit. [Lokale Builds mit Xcode](https://docs.expo.dev/guides/local-app-development/)
