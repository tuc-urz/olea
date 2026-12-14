![OLEA](docs/banner_text_outlined.svg)

# OLEA (zuvor OpenASiST)

OLEA (Open Learning and Education Application) ist eine Open-Source-Basis für Hochschul-Apps auf Android und iOS. Je nach Konfiguration können Hochschulen damit zum Beispiel Nachrichten, Stundenpläne, Mensa-Speisepläne und Stellenangebote in ihrer App bereitstellen.

Die Apps der HTWK Leipzig und der TU Chemnitz sind bestehende Hochschulvarianten. Ihr gemeinsames Repository liegt im [GitLab der TU Chemnitz](https://gitlab.hrz.tu-chemnitz.de/OpenASiST/openasist).

## Aufbau des Repositories

|Pfad|Inhalt|
|-|-|
|[`apps/app-olea/`](apps/app-olea/)|OLEA-App mit ihrer Konfiguration und den Skripten für Entwicklung und Build|
|[`packages/`](packages/)|Gemeinsame OLEA-Basis mit wiederverwendbaren Komponenten, Ansichten und Bibliotheken. Sie wird als `@olea-bps/base` eingebunden.|

## Dokumentation

* [OLEA lokal starten](docs/quickstart.md) führt vom Checkout bis zum Start im Android-Emulator und enthält einen kurzen Hinweis zum lokalen iOS-Build..
* [Eine eigene Hochschul-App aufbauen](docs/hochschul-app.md) zeigt App-Konfiguration, Branding und eine REST-Datenquelle am News-Modul.
* [Theming](docs/theming.md) erklärt Farbpaletten, gemeinsame Stile und die Anpassung einzelner Komponenten.
* [REST-API und Datenquellen](docs/rest-api.md) erklärt, wie du eine Datenquelle in OLEA konfigurierst, und verweist am Beispiel von News und Mensa auf die OpenAPI-Spezifikation des HTWK-Kollektors.
* [Lokale Paketentwicklung](LOCAL-PACKAGE_DEVELOPMENT.md) zeigt, wie Änderungen an der OLEA-Basis direkt in der OLEA-App getestet werden.
* [Mitwirken](#mitwirken) erklärt den Weg vom Issue zum Pull Request.

Die offenen Dokumentationsaufgaben stehen in [#195](https://github.com/tuc-urz/olea/issues/195).

## Mitwirken

Du kannst Fehler melden, Funktionen vorschlagen oder Code zur gemeinsamen OLEA-Basis beitragen. Zum lokalen Testen steht die öffentliche OLEA-App
zur Verfügung. Eine eigene Hochschul-App ist dafür nicht erforderlich.

1. Für jeden Pull Request muss es ein zugehöriges GitHub-Issue geben. Nutze ein bestehendes Issue oder lege bei Bedarf eines an. Größere
   Features besprichst du am besten vorab im Issue mit dem Projektteam.
2. Erstelle einen Arbeitsbranch auf Basis von `develop`. Wenn du keine Schreibrechte im OLEA-Repository hast, arbeite in einem persönlichen Fork.
3. Teste deine Änderung in der öffentlichen OLEA-App.
   [Zum Schnellstart](docs/quickstart.md)
4. Öffne einen Pull Request gegen `tuc-urz/olea:develop`. Verlinke das zugehörige Issue und beschreibe kurz, was du geändert und geprüft hast.

## OLEA-Team

* TU Chemnitz
* HTWK Leipzig
* BPS Bildungsportal Sachsen GmbH
* codeculture

## Lizenz

OLEA steht unter der [Apache-Lizenz 2.0](LICENSE). Eigenständige Weiterentwicklungen, etwa in einem Fork, sind im Rahmen dieser Lizenz möglich.

