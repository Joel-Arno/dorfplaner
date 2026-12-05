# Dorfplaner

Inoffizieller Planer für Upgrades, Lager und Erze. Läuft komplett im Browser (`docs/`, GitHub Pages).

This material is unofficial and is not endorsed by Supercell. For more information see Supercell's Fan Content Policy:
https://supercell.com/fan-content-policy. Spielbilder © Supercell.

Spieldaten und Bildquelle: https://github.com/chiefpansancolt/clash-of-clans-data (MIT),
Ergänzungen für Rathaus 19: clashclock.com (siehe `werkzeug/th19.json`).

## Pflege
- Lokal testen: `node lokal.mjs`, dann http://localhost:8787 (GitHub wird nachgebildet: Name `test`, Token `test-token`).
- Spieldaten neu bauen: `python3 -I werkzeug/build.py <Pfad zu clash-of-clans-data/data>`
- Events: Liste `EV` in `docs/app.js`.
- Einrichtung: `ANLEITUNG.md`
