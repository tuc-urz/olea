# REST-API für Hochschul-Apps

Der HTWK-Kollektor ist eine öffentliche Beispieldatenquelle für OLEA. Seine OpenAPI-Spezifikation beschreibt die Endpunkte, Parameter und Antwortformate dieses Kollektors. Welche Endpunkte eine App benötigt, hängt von den aktivierten Modulen und ihren API-Providern ab.

- [API-Dokumentation des HTWK-Kollektors](https://app.htwk-leipzig.de/api/docs)
- [OpenAPI-Spezifikation als JSON](https://app.htwk-leipzig.de/api/docs.jsonopenapi)

## Datenquelle in OLEA konfigurieren

Die OLEA-Vorlage konfiguriert News und Mensa in [`apps/app-olea/constants/Settings.js`](../apps/app-olea/constants/Settings.js). Für den HTWK-Kollektor verwenden die Module den Provider `hs-collector-v2` und die Basis-URL `https://app.htwk-leipzig.de/api/`. Die News-Konfiguration am Minimalbeispiel zeigt die [Hochschul-App-Anleitung](hochschul-app.md). Ist in der App Staging aktiv, verwende die zum Modul gehörende Staging-Konfiguration.

Die Pfade in der OpenAPI-Spezifikation beziehen sich auf den Host und enthalten bereits `/api`. An die konfigurierte Basis-URL hängt der OLEA-Provider beispielsweise `feed` an. Die vollständige URL lautet dann `https://app.htwk-leipzig.de/api/feed`.

## Endpunkte für News und Mensa

| Modul | GET-Pfad laut OpenAPI | Antwort |
| --- | --- | --- |
| News | `/api/feed` | Liste der Nachrichtenkanäle, unter anderem mit `feedid`, `title` und `language`. |
| News | `/api/feed/{feed}` | Liste der Beiträge des Kanals mit der gewählten `feedid`. |
| Mensa | `/api/canteens` | Liste der Mensen, unter anderem mit `id`, `title` und `type`. |
| Mensa | `/api/canteens/{canteenId}/menus/{day}` | Liste der Angebote einer Mensa am angegebenen Tag. OLEA übergibt den Tag als `YYYY-MM-DD`. |

### Beispiel für einen News-Beitrag

Sende `GET https://app.htwk-leipzig.de/api/feed` mit `Accept: application/json` und entnimm der Antwort eine `feedid`. Mit der Beispiel-ID `1` lautet die nächste Anfrage `GET https://app.htwk-leipzig.de/api/feed/1`. OLEA gleicht die Kanalsprache standardmäßig mit der App-Sprache ab. Für Deutsch verwendet die Vorlage `deu`.

Gekürzte Beispielantwort mit erfundenem Inhalt:

```json
[
  {
    "title": "Bibliothek verlängert Öffnungszeiten",
    "guid": "https://hochschule.example/news/bibliothek",
    "link": "https://hochschule.example/news/bibliothek",
    "pubdate": "2026-12-01T10:00:00+01:00",
    "shortDesc": "Neue Öffnungszeiten ab Dezember.",
    "desc": "<p>Die Bibliothek hat montags länger geöffnet.</p>"
  }
]
```

Die vollständigen Antwortfelder und Typen stehen in der OpenAPI-Spezifikation. Wenn deine Hochschule eine eigene Datenquelle bereitstellt, gleiche deren Antworten mit den Anforderungen des gewählten Providers ab und prüfe einen Kanal samt Beitrag oder eine Mensa samt Tagesmenü in der App.
