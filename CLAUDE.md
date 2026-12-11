# NordPDF – arbeidsregler

- NordPDF bygger på en MIT-lisensiert PDF-kjerne (`frontend` bygges med `--mode core`), pluss målemodulen og skrivebordsappen i `desktop/`.
- Java-koden ligger i pakken `no.nordpdf`. Pakkene `stirling.software.jpdfium` og `stirling.software.officeconvert` og Maven-gruppen `com.stirling` tilhører eksterne biblioteker og skal ikke døpes om.
- Gamle data som fortsatt skal kunne leses: mål lagret som `StirlingMeasurementV2` i PDF-er (`measurementPdfStorage.ts`) og gamle standardverdier i `settings.yml` (`ConfigInitializer.java`).
- `LICENSE` skal beholde alle copyright-linjer (MIT krever det).
- Appvinduet (`desktop/main.js`) starter motoren på fast port 47913, så lagrede innstillinger i vinduet overlever omstart.
- Versjon: GitHub Release-taggen (`vX.Y.Z`) styrer versjonen i installasjonsfilene. `NORDPDF_VERSJON` brukes bare av `lag-deb.sh` for lokale bygg.
- Utgivelse: skriv «hva er nytt» i `utgivelser/vX.Y.Z.md` og start «NordPDF utgivelse» under Actions med versjonen. Den bygger Linux, Windows og Mac, legger filene på utgivelsen og oppdaterer nedlastingsknappene i README.
- Prøvebygg: «NordPDF prøvebygg» kjører på alle grener unntatt `main` og sjekker at motoren kompilerer og starter.
