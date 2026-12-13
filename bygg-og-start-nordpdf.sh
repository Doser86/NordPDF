#!/bin/bash
# ViddePDF – bygger og starter ViddePDF på denne PC-en (Zorin/Ubuntu, x86_64).
# Alt havner i denne mappen: Java 25 lastes ned hit (./jdk), ingenting installeres i systemet og ingenting slettes.
set -euo pipefail
cd "$(dirname "$0")"
DIR="$(pwd)"
PORT="${NORDPDF_PORT:-8085}"

if [ ! -x "$DIR/jdk/bin/java" ]; then
  echo "== Laster ned Java 25 (Eclipse Temurin) til $DIR/jdk …"
  mkdir -p "$DIR/jdk.tmp"
  curl -fL --progress-bar "https://api.adoptium.net/v3/binary/latest/25/ga/linux/x64/jdk/hotspot/normal/eclipse" -o "$DIR/jdk.tmp/jdk.tar.gz"
  tar xzf "$DIR/jdk.tmp/jdk.tar.gz" -C "$DIR/jdk.tmp"
  mv "$DIR/jdk.tmp"/jdk-* "$DIR/jdk"
  rm -f "$DIR/jdk.tmp/jdk.tar.gz"; rmdir "$DIR/jdk.tmp"
fi
export JAVA_HOME="$DIR/jdk"
export PATH="$JAVA_HOME/bin:$PATH"
java -version 2>&1 | head -1

VERSJON="$(cat "$DIR/NORDPDF_VERSJON" 2>/dev/null || echo 1)"
if [ -f "$DIR/ViddePDF.jar" ] && [ "$(cat "$DIR/.bygget_versjon" 2>/dev/null || echo 1)" != "$VERSJON" ]; then
  mv "$DIR/ViddePDF.jar" "$DIR/ViddePDF.jar.forrige"   # ny versjon pakket ut – bygges på nytt, forrige jar beholdes
fi
if [ ! -f "$DIR/ViddePDF.jar" ]; then
  echo "== Bygger ViddePDF (første gang tar det 5–15 minutter) …"
  ./gradlew --no-daemon :nordpdf:bootJar \
    -PbuildWithFrontend=true -PprebuiltFrontend=true -PbuildWithPortal=false \
    -Dorg.gradle.java.installations.paths="$JAVA_HOME" -Dorg.gradle.java.installations.auto-download=false
  JAR=$(ls -S app/core/build/libs/*.jar | grep -v plain | head -1)
  cp "$JAR" "$DIR/ViddePDF.jar"
  echo "== Ferdig bygget: $DIR/ViddePDF.jar"
  echo "$VERSJON" > "$DIR/.bygget_versjon"
fi

mkdir -p "$DIR/data"
cd "$DIR/data"
echo "== Starter ViddePDF på http://localhost:$PORT  (Ctrl+C stopper)"
( sleep 25; xdg-open "http://localhost:$PORT" >/dev/null 2>&1 || true ) &
exec java -jar "$DIR/ViddePDF.jar" --server.port="$PORT"
