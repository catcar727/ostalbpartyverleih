#!/usr/bin/env bash
# werkzeuge.sh <ordner>: lädt apktool und bundletool (Android build-tools 36.0.0 kommen vom SDK)
set -euo pipefail; mkdir -p "$1"; cd "$1"
curl -sfLo apktool.jar https://github.com/iBotPeaches/Apktool/releases/download/v2.12.1/apktool_2.12.1.jar
curl -sfLo bundletool.jar https://github.com/google/bundletool/releases/download/1.18.3/bundletool-all-1.18.3.jar
sha256sum -c <<S
66cf4524a4a45a7f56567d08b2c9b6ec237bcdd78cee69fd4a59c8a0243aeafa  apktool.jar
a099cfa1543f55593bc2ed16a70a7c67fe54b1747bb7301f37fdfd6d91028e29  bundletool.jar
S
