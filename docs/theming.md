# Theming in OLEA

Die öffentliche OLEA-App zeigt, wie eine Hochschul-App ihr Theme definiert und an die gemeinsamen Komponenten weitergibt. Die folgenden Pfade beziehen sich auf `apps/app-olea/` im öffentlichen Repository.

| Datei | Aufgabe |
| --- | --- |
| `constants/layout/Colors.js` | Farbwerte und Rollen wie `appbarBackground`, `appbarText` oder `safeAreaBackground`. Enthält die Paletten für Hell, Dunkel und beide Varianten mit hohem Kontrast. |
| `constants/layout/Styles.js` | `getStyles()` erzeugt gemeinsam genutzte Stile aus der gewählten Palette, den Schriftgrößen und Zeilenhöhen. |
| `constants/Theme.js` | `getTheme()` wählt Palette und Schriftgrößen anhand der Einstellungen und stellt sie als `theme.colors` und `theme.themeStyles` bereit. Das Theme enthält auch Icons, App-Einstellungen und CSS für WebView-Inhalte. |
| `Main.js` | Verwendet `getTheme()`, um das aktive Theme für die App zu erzeugen. |

## Farben einer Hochschul-App anpassen

Für eine Änderung am Branding bearbeitest du die Farbrollen in der eigenen App. Wenn du etwa die Farbe der App-Leiste änderst, prüfe `appbarBackground`, `appbarText`, `appbarIconColor` und `appbarSubtitle` zusammen. Die dunklen und kontrastreichen Paletten übernehmen Werte aus anderen Paletten und überschreiben einzelne Rollen. Prüfe deshalb, welche Werte in jeder Variante tatsächlich greifen.

## Beispiel für einen gemeinsamen Komponentenstil

Das in der OLEA-Vorlage eingebundene Dashboard verwendet `themeStyles.appSafeAreaContainer`. Der Stil setzt seinen Hintergrund in `constants/layout/Styles.js` auf `colors.safeAreaBackground`. Soll sich die Fläche in deiner App farblich ändern, passe die Rolle in `Colors.js` an. Soll sich der gemeinsam verwendete Containerstil ändern, bearbeite den entsprechenden Eintrag in `getStyles()`. Prüfe dabei auch die anderen Ansichten, die denselben Stil verwenden. [Dashboard-Komponente](https://github.com/tuc-urz/olea/blob/26eb481/packages/views/DashboardHtwk/index.js)

Für die Sichtprüfung bieten sich Hell, Dunkel sowie beide Varianten mit hohem Kontrast an. Prüfe beim App-Rahmen auch den oberen und unteren Bildschirmrand unter Android und iOS. Logo und Launcher-Icons werden separat konfiguriert. [Eigene Hochschul-App aufbauen](hochschul-app.md#3-logo-und-farben-ändern)
