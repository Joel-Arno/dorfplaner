# Dorfplaner online stellen (GitHub)

## Was Claude übernimmt
- Das öffentliche Repo `dorfplaner` (nur die App) und das private Repo `dorfplaner-daten` anlegen.
- Hochladen und GitHub Pages einschalten, erst nach deinem Ja.

## Was du selbst machst

### 1. Anmeldung bestätigen
Claude startet die Anmeldung, du bestätigst sie im Browser mit dem angezeigten Code.

### 2. Zugangsschlüssel (Token) für den Sync erstellen
**Den Token nie in den Chat kopieren.** Er gehört nur in die App auf deinen Geräten.

1. Auf github.com: Profilbild oben rechts → **Settings** → links ganz unten **Developer settings**
2. **Personal access tokens** → **Fine-grained tokens** → **Generate new token**
3. **Token name:** `Dorfplaner`
4. **Expiration:** am besten ein Jahr (ohne Ablauf geht auch, ist aber weniger sicher)
5. **Repository access:** **Only select repositories** → nur `dorfplaner-daten`
6. **Permissions → Repository permissions → Contents:** Zugriff **Read and write**
7. **Generate token** und den Token kopieren (er wird nur einmal angezeigt)

### 3. Geräte einrichten
1. **Handy:** Adresse in Safari öffnen → Teilen → *Zum Home-Bildschirm*. **In der abgelegten App**
   den Dorf-Export einfügen und unter *Mehr* GitHub-Name, `dorfplaner-daten` und Token eingeben.
2. **iPad:** genauso. Den Token bekommst du z. B. über die gemeinsame Zwischenablage oder einen Passwort-Manager.

Einen neuen Export fügst du nur auf einem Gerät ein; das andere bekommt ihn über den Sync.

## Gut zu wissen
- Die Webseite ist öffentlich. Dein Stand liegt nur im privaten Repo. Die App schreibt nie in ein öffentliches Daten-Repo.
- Der Spielertag aus dem Export wird nicht gespeichert.
- Der Token bleibt auf dem Gerät gespeichert. Andere Webseiten unter deiner `github.io`-Adresse könnten ihn lesen;
  deshalb darf er nur auf `dorfplaner-daten` zugreifen. Bei Verlust eines Geräts: Token auf GitHub löschen.
- Ändern beide Geräte dasselbe Feld, gewinnt die neuere Änderung. Export und Zielliste zählen jeweils als ein Feld.
- Änderungen werden nach etwa 5 Sekunden hochgeladen; das andere Gerät holt sie beim Öffnen oder innerhalb einer Minute.
- Läuft der Token ab: neuen erstellen, in der App *Gerät trennen* und neu verbinden.
- Die Spielbilder gehören Supercell: Die App muss kostenlos bleiben und den Fan-Hinweis unten behalten
  (https://supercell.com/fan-content-policy). Kein „clash“ oder „supercell“ in Name oder Adresse.
