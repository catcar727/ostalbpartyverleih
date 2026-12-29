#!/usr/bin/env bash
# build.sh <projektordner> <versionName> <versionCode> <ausgabe-basisname> [aab]
# Schlüssel: KEYSTORE und KS_PASS (Alias verleihwerk). Werkzeuge in TOOLS: apktool.jar 2.12.1, bundletool.jar 1.18.3, sdk (build-tools 36.0.0)
set -euo pipefail
P=$1 VN=$2 VC=$3 O=$4; T=${TOOLS:?Ordner mit apktool.jar und bundletool.jar}; BT=${BUILD_TOOLS:-$T/sdk/build-tools/36.0.0}; export KS_PASS
sed -i "s/versionCode: .*/versionCode: $VC/;s/versionName: .*/versionName: $VN/" "$P/apktool.yml"
W=$(mktemp -d)
java -jar $T/apktool.jar b -q -f -o $W/raw.apk "$P"
$BT/zipalign -f -P 16 4 $W/raw.apk $W/al.apk
$BT/apksigner sign --ks "$KEYSTORE" --ks-key-alias verleihwerk --ks-pass env:KS_PASS --v3-signing-enabled false --out "$O.apk" $W/al.apk
if [ "${5:-}" = aab ]; then
  $BT/aapt2 convert --output-format proto -o $W/p.apk $W/raw.apk
  mkdir $W/base; (cd $W/base; unzip -q ../p.apk; mkdir manifest dex; mv AndroidManifest.xml manifest/; mv *.dex dex/; rm -rf META-INF original; zip -qr ../base.zip manifest dex res assets resources.pb)
  echo '{"compression":{"uncompressedGlob":["assets/**.mp4","assets/**.mp3","assets/**.jpg"]}}' > $W/c.json   # WebView spielt Videos nur unkomprimiert ab
  rm -f "$O.aab"; java -jar $T/bundletool.jar build-bundle --config=$W/c.json --modules=$W/base.zip --output="$O.aab"
  jarsigner -keystore "$KEYSTORE" -storepass:env KS_PASS -sigalg SHA256withRSA -digestalg SHA-256 "$O.aab" verleihwerk >/dev/null
  java -jar $T/bundletool.jar validate --bundle="$O.aab" >/dev/null
  java -jar $T/bundletool.jar build-apks --bundle="$O.aab" --output=$W/t.apks --mode=universal --aapt2=$BT/aapt2 --ks="$KEYSTORE" --ks-key-alias=verleihwerk --ks-pass=pass:$KS_PASS
  unzip -qo $W/t.apks universal.apk -d $W; mv $W/universal.apk "$O.apk"
fi
$BT/aapt2 dump badging "$O.apk" | grep -v "^application-label-\|densities"; $BT/apksigner verify --print-certs "$O.apk" | grep SHA-256; ls -la "$O".*; rm -rf $W
