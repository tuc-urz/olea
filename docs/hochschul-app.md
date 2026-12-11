# Eine eigene Hochschul-App aufbauen

Als Vorlage dient `apps/app-olea` im öffentlichen [OLEA-Repository](https://github.com/tuc-urz/olea). Am Ende hat der Development-Build eine eigene App-Kennung, ein eigenes Erscheinungsbild und zeigt Nachrichten aus einer REST-Datenquelle.

> Entwurf für den Review zu [#195](https://github.com/tuc-urz/olea/issues/195). Der Aufbau ist anhand von `develop` bei `26eb481` geprüft. Der vollständige Build der angepassten App steht noch aus.

## Ausgangspunkt wählen

Für eine eigene Hochschul-App stehen zwei Wege offen:

- **Fork des OLEA-Repositories.** Du übernimmst `apps/app-olea` als Vorlage
  und passt die App im vorhandenen Workspace an.
- **Eigenes App-Repository.** Du pflegst die App und ihre Konfiguration
  im eigenen Repository und bindest `@olea-bps/base` als versionierte
  Abhängigkeit ein.

Das folgende Minimalbeispiel zeigt den Einstieg über einen Fork.

## 1. Mit der OLEA-Vorlage im Fork starten

Erstelle einen Fork von `tuc-urz/olea`, klone ihn und lege einen
Arbeitsbranch auf Basis von `develop` an. Fahre in deinem Fork mit
`yarn.cmd install --frozen-lockfile` im Repository-Root fort und folge
danach dem Abschnitt [Android-Build erstellen und starten](quickstart.md#android-build-erstellen-und-starten).

Die Vorlage unter `apps/app-olea` bindet `@olea-bps/base` bereits über ihre `package.json` ein. Im Fork liegt der Quellcode dieser Basis unter `packages/`. Lass bei den ersten Anpassungen die Verzeichnisstruktur, den Import der Basis und die Metro-Konfiguration bestehen. Die Metro-Konfiguration verwendet unter anderem die Lizenzdatei im Repository-Root.

## 2. Name und App-Kennung festlegen

Bearbeite im Fork auf deinem Arbeitsbranch die folgenden Dateien unter `apps/app-olea/`.

| Datei | Einstellung |
| --- | --- |
| `app.json` | `expo.name` für den Anzeigenamen, `expo.slug` für den Expo-Projektbezeichner, `expo.scheme` für das URL-Schema sowie `expo.android.package` und `expo.ios.bundleIdentifier` für eigene App-Kennungen. |
| `app.development.json` und `app.staging.json` | Die dort hinterlegten Namen und Android-Paketnamen anpassen. `app.config.js` lädt diese Überschreibungen abhängig von `VARIANT`. |
| `constants/Settings.js` | `name` für die App-interne Konfiguration sowie die Asset-Pfade für `logo` und `header`. |
| `app.json`, Abschnitt `expo.extra.eas` | Für Builds mit EAS ein eigenes Expo-Projekt zuordnen. Der Wert `projectId` aus der Vorlage gehört zur OLEA-App. |

Als Beispielwerte eignen sich der Name `Campus Musterstadt` und die Android-Paket-ID `de.example.campus`. Prüfe vor dem Build insbesondere die Development-Variante aus dem App-Ordner:

```powershell
$env:VARIANT = "development"
yarn.cmd expo config --type public
```

Der angezeigte App-Name und die Android-Paket-ID sollten zur eigenen App passen.

## 3. Logo und Farben ändern

Das Logo innerhalb der App konfigurierst du über `logo` in `constants/Settings.js`. Die Icons für den Android-Launcher und für iOS stehen in `app.json`. Für die Farben beginne in `constants/layout/Colors.js`. Ändere zum Beispiel die Hintergrund- und Textfarbe der App-Leiste gemeinsam, damit die Beschriftung lesbar bleibt. Die [Theming-Anleitung](theming.md) erklärt, wie helle, dunkle und kontrastreiche Paletten sowie gemeinsame Komponentenstile zusammenspielen.

## 4. Das News-Modul mit einer REST-Datenquelle verbinden

Die Vorlage hat das News-Modul bereits eingebunden. Ändere in `apps/app-olea/constants/Settings.js` für den ersten Test gezielt `modules.news.api.production`. Die Vorlage verwendet dasselbe Standardobjekt auch für die Mensa. Setze daher die URL direkt am News-Modul, wenn ausschließlich dessen Datenquelle wechseln soll.

```js
news: {
  api: {
    ...defaultApiConfig,
    production: {
      provider: 'hs-collector-v2',
      url: 'https://app.htwk-leipzig.de/api/'
    }
  },
  showFallbackImage: true
},
```

Die URL ist die öffentlich abrufbare Beispieldatenquelle aus der Vorlage. Für die eigene Hochschule ersetzt du sie durch die Basis-URL einer kompatiblen Schnittstelle. Ist in der App der Staging-Server gewählt, verwendet das Modul `api.staging`.

| Anfrage | Antwort |
| --- | --- |
| [`GET /feed`](https://app.htwk-leipzig.de/api/feed) | JSON-Liste der Nachrichtenkanäle, unter anderem mit `feedid`, `title` und `language`. Die App gleicht die Kanalsprache standardmäßig mit der gewählten App-Sprache ab. Für Deutsch verwendet die Vorlage `deu`. |
| [`GET /feed/1`](https://app.htwk-leipzig.de/api/feed/1) | JSON-Liste der Beiträge des Beispielkanals, unter anderem mit `title`, `guid`, `pubdate`, `desc` und `link`. |

Gekürzte Beispielantwort für `GET /feed` mit einem fiktiven Kanal:

```json
[
  {
    "feedid": 1,
    "title": "Campus-Nachrichten",
    "language": "deu",
    "description": "Meldungen der Hochschule",
    "url": "https://hochschule.example/aktuelles"
  }
]
```

Die beiden Anfragen und die Verarbeitung der Kanäle stehen im [OLEA-News-Kontext](https://github.com/tuc-urz/olea/tree/26eb481/packages/context/context-news). Das Beispiel zeigt die Anbindung des News-Moduls. Weitere Module können eigene Datenformate und Einstellungen haben.

Weitere Endpunkte und die OpenAPI-Spezifikation des HTWK-Kollektors
findest du unter [REST-API und Datenquellen](rest-api.md).

## 5. Build und Datenquelle prüfen

Erstelle nach den Änderungen an der App-Kennung im App-Ordner einen neuen Build mit `yarn.cmd android`, wie im [Schnellstart](quickstart.md) beschrieben. Prüfe im Emulator den Namen im Launcher, Logo und Farben in der App sowie das Laden eines News-Kanals und das Öffnen eines Beitrags. Für die Beispielquelle stelle die App auf Deutsch.

Wie du eigene Änderungen an der gemeinsamen Basis im Fork mitprüfst, steht in der [Anleitung zur lokalen Paketentwicklung](../LOCAL-PACKAGE_DEVELOPMENT.md).
