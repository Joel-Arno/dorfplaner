# Dorfplaner

Inoffizieller Planer für Upgrades. Läuft komplett im Browser (`docs/`, GitHub Pages).

This material is unofficial and is not endorsed by Supercell. For more information see Supercell's Fan Content Policy:
https://supercell.com/fan-content-policy. Spielbilder © Supercell.

Spieldaten und Bildquelle: https://github.com/chiefpansancolt/clash-of-clans-data (MIT),
Preise, Zeiten, Level und deutsche Namen (Stand 17.11.2026): https://github.com/ClashKingInc/ClashKingAssets (GPL-3.0).

## Pflege
- Lokal testen: `node lokal.mjs`, dann http://localhost:8787.
- Spieldaten neu bauen: `python3 -I werkzeug/build.py <ClashKingAssets-Ordner> <clash-of-clans-data/data>`
- Events: Liste `EV` in `docs/app.js`.
- Einrichtung: `ANLEITUNG.md`
- Detail-Fenster: Texte in `werkzeug/texte.json`, Event-Texte in `docs/detail.js`.
