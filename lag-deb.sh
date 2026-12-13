#!/bin/bash
# ViddePDF – lager installasjonsfil for Linux (.deb) av det som er bygget her: ViddePDF.jar + egen Java (jlink) + appvinduet.
# Kjøres i nordpdf-mappen etter at bygg-og-start-nordpdf.sh har bygget ViddePDF.jar. Ingenting installeres; fila havner i ~/Nedlastinger.
set -euo pipefail
cd "$(dirname "$0")"
DIR="$(pwd)"
VERSJON="0.$(cat NORDPDF_VERSJON 2>/dev/null || echo 1).0"
[ -f ViddePDF.jar ] || { echo "STOPP: fant ikke ViddePDF.jar – kjør ./bygg-og-start-nordpdf.sh først"; exit 1; }
[ -x jdk/bin/jlink ] || { echo "STOPP: fant ikke jdk/bin/jlink – kjør ./bygg-og-start-nordpdf.sh først"; exit 1; }
[ -x desktop/ViddePDF-linux-x64/nordpdf ] || { echo "STOPP: fant ikke desktop/ViddePDF-linux-x64 (pakk ut nordpdf-desktop.tar.gz her)"; exit 1; }
command -v dpkg-deb >/dev/null || { echo "STOPP: dpkg-deb mangler"; exit 1; }

BYGG="$DIR/deb-bygg"; [ -e "$BYGG" ] && mv "$BYGG" "$DIR/deb-bygg.forrige.$(date +%s)"
ROT="$BYGG/nordpdf_${VERSJON}_amd64"; APP="$ROT/opt/nordpdf"
mkdir -p "$ROT/DEBIAN" "$APP" "$ROT/usr/bin" "$ROT/usr/share/applications" "$ROT/usr/share/icons/hicolor/512x512/apps"
echo "== Kopierer appvinduet …"
cp -a desktop/ViddePDF-linux-x64/. "$APP/"
echo "== Lager egen Java til appen (jlink) …"
MODULER=$(jdk/bin/java --list-modules | sed 's/@.*//' | grep -v -E "^(jdk\.incubator|jdk\.jlink$|jdk\.jpackage$)" | paste -sd, -)  # alle moduler i JDK-en (virker også uten jmods-mappe)
jdk/bin/jlink --add-modules "$MODULER" --strip-debug --no-man-pages --no-header-files --compress zip-6 --output "$APP/resources/jre" \
  || { echo "   (jlink gikk ikke – bruker hele Java-mappen i stedet)"; rm -rf "$APP/resources/jre" 2>/dev/null || true; cp -a jdk "$APP/resources/jre"; }
cp ViddePDF.jar "$APP/resources/ViddePDF.jar"
cp "$APP/resources/app/ikon.png" "$ROT/usr/share/icons/hicolor/512x512/apps/nordpdf.png"
ln -s /opt/nordpdf/nordpdf "$ROT/usr/bin/nordpdf"
cat > "$ROT/usr/share/applications/nordpdf.desktop" <<DESK
[Desktop Entry]
Type=Application
Name=ViddePDF
GenericName=PDF-verktøy
Comment=Gratis, privat PDF-verktøy med måling i tegninger
Exec=/opt/nordpdf/nordpdf %U
Icon=nordpdf
Terminal=false
Categories=Office;Graphics;Viewer;
MimeType=application/pdf;
StartupWMClass=ViddePDF
DESK
STR=$(du -sk "$ROT/opt" | cut -f1)
cat > "$ROT/DEBIAN/control" <<CTRL
Package: nordpdf
Version: $VERSJON
Architecture: amd64
Maintainer: ViddePDF <nordpdf@mtn-reg.no>
Installed-Size: $STR
Depends: libgtk-3-0t64 | libgtk-3-0, libnss3, libgbm1, libasound2t64 | libasound2, libxss1
Section: graphics
Priority: optional
Homepage: https://github.com/Doser86/ViddePDF
Description: ViddePDF – gratis, privat PDF-verktøy
 Slå sammen, del opp, konverter, signer og mål i PDF-tegninger.
 Alt kjører lokalt på maskinen. Åpen kildekode (MIT-lisens).
CTRL
cat > "$ROT/DEBIAN/postinst" <<'POST'
#!/bin/sh
set -e
# Chromium-sandkassen i appvinduet må eies av root og ha setuid
chown root:root /opt/nordpdf/chrome-sandbox
chmod 4755 /opt/nordpdf/chrome-sandbox
command -v update-desktop-database >/dev/null && update-desktop-database -q /usr/share/applications || true
command -v gtk-update-icon-cache >/dev/null && gtk-update-icon-cache -q /usr/share/icons/hicolor || true
exit 0
POST
chmod 755 "$ROT/DEBIAN/postinst"
echo "== Pakker .deb …"
mkdir -p "$ROT/usr/share/doc/nordpdf" && cp LICENSE "$ROT/usr/share/doc/nordpdf/copyright"  # MIT krever at lisensteksten følger med
dpkg-deb --root-owner-group --build "$ROT" "$HOME/Nedlastinger/nordpdf_${VERSJON}_amd64.deb" >/dev/null
ls -lh "$HOME/Nedlastinger/nordpdf_${VERSJON}_amd64.deb"
echo "=== FERDIG. Installer med:  sudo apt install ~/Nedlastinger/nordpdf_${VERSJON}_amd64.deb"
