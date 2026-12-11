# Änderungen an der OLEA-Basis lokal testen

Das öffentliche OLEA-Repository enthält die Referenz-App unter `apps/app-olea/` und das gemeinsame Paket `@olea-bps/base` unter `packages/`. Yarn Classic richtet die Workspaces bei der Installation aus dem Repository-Root ein. Die App importiert die Basis als `@olea-bps/base`, und Metro kann die lokalen Quelldateien aus dem Workspace lesen. Für diesen Ablauf ist keine Veröffentlichung des Pakets erforderlich.

## Im selben Repository

1. Richte die OLEA-App nach dem [Schnellstart](docs/quickstart.md) ein. Führe die Installation der Abhängigkeiten im Stammverzeichnis aus.
2. Bearbeite die gemeinsame Komponente oder das Modul unter `packages/`.
3. Starte die App aus `apps/app-olea/` mit Metro und öffne die betroffene Ansicht im bereits installierten Development-Build. Je nach Änderung kann ein Neuladen der App nötig sein. Bei Änderungen an nativen Abhängigkeiten oder Expo-Konfigurationsplugins erstelle einen neuen Development-Build.
4. Prüfe, ob die erwartete Änderung sichtbar ist und ob der bisherige Ablauf weiter funktioniert.

Wenn die App lokale Änderungen scheinbar nicht übernimmt, prüfe zuerst, welcher Checkout und welcher Metro-Prozess laufen. Du kannst im App-Ordner mit `node -p "require.resolve('@olea-bps/base')"` als Vorprüfung kontrollieren, auf welchen Pfad Node die Basis auflöst. Die Sichtprüfung in der App bestätigt, welchen Code Metro tatsächlich bündelt.

## Hochschul-App in einem eigenen Repository

Der oben beschriebene Workspace-Weg ist für die OLEA-Vorlage im selben Repository gedacht. Für eine App in einem getrennten Repository braucht es einen eigenen Weg, die lokale Basis mit Metro einzubinden. Eine dafür empfohlene und getestete Anleitung ist noch offen.

Allgemein nutzbare Änderungen kannst du anschließend im öffentlichen Projekt einreichen. [Mitwirken](README.md#mitwirken)
