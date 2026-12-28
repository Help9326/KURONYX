#!/usr/bin/env bash
# Build an unsigned APK using the Android SDK without a Gradle download.
set -euo pipefail
cd "$(dirname "$0")/.."
sdk=${ANDROID_HOME:?Set ANDROID_HOME to your Android SDK directory}
export PATH="$sdk/build-tools/36.0.0:$PATH"
jar="$sdk/platforms/android-36/android.jar"
src=app/src/main
mkdir -p build
out=$(mktemp -d "$PWD/build/assembly.XXXXXXXX")
mkdir -p "$out/classes" "$out/dex"
echo 'package ir.setnama.training; final class BuildConfig {static final String MEDIA_URL="";}' > "$out/BuildConfig.java"
aapt2 compile --dir "$src/res" -o "$out/res.zip"
sed 's/<manifest /<manifest package="ir.setnama.training" android:versionCode="14" android:versionName="2.10" /' "$src/AndroidManifest.xml" > "$out/AndroidManifest.xml"
aapt2 link -I "$jar" --manifest "$out/AndroidManifest.xml" --min-sdk-version 26 --target-sdk-version 36 -A "$src/assets" -o "$out/base.apk" "$out/res.zip"
javac -encoding UTF-8 --release 8 -classpath "$jar" -d "$out/classes" "$src/java/ir/setnama/training/"*.java "$out/BuildConfig.java"
d8 --min-api 26 --lib "$jar" --output "$out/dex" "$out/classes/ir/setnama/training/"*.class
(cd "$out/dex"; zip -q ../base.apk classes.dex)
zipalign -f -P 16 4 "$out/base.apk" build/kuronyx-unsigned.apk
