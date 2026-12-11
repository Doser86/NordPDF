# NordPDF – arbeidsregler

- NordPDF er en fork av Stirling-PDF, bare MIT-kjernen (`frontend` bygges med `--mode core`), pluss målemodulen og skrivebordsappen i `desktop/`.
- Kodestandarden fra Stirling gjelder fortsatt for koden: les `arkiv/stirling/AGENTS.md` før kodeendringer.
- Interne navn (`stirling.software`, `StirlingFile`, `X-Stirling-*`) beholdes; alt brukeren ser skal hete NordPDF.
- Versjon: GitHub Release-taggen (`vX.Y.Z`) styrer versjonen i installasjonsfilene. `NORDPDF_VERSJON` brukes bare av `lag-deb.sh` for lokale bygg.
- Utgivelse: skriv «hva er nytt» i `utgivelser/vX.Y.Z.md` og push taggen `vX.Y.Z` (eller lag en Release på GitHub). `.github/workflows/nordpdf-utgivelse.yml` bygger da Linux, Windows og Mac og legger filene på utgivelsen.
