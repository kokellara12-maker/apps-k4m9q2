#!/bin/bash
# Compila Fidget para iPhone sin firmar (.ipa). Se firma al instalarlo con Sideloadly/AltStore.
set -euo pipefail
cd "$(dirname "$0")/.."
APP=build/Payload/Fidget.app
rm -rf build && mkdir -p "$APP"
SDK=$(xcrun --sdk iphoneos --show-sdk-path)
xcrun --sdk iphoneos swiftc -O -swift-version 5 -target arm64-apple-ios15.0 -sdk "$SDK" \
  ios-fidget/main.swift -o "$APP/Fidget" -framework UIKit -framework WebKit
cp ios-fidget/Info.plist "$APP/Info.plist"
cp ios-fidget/icons/*.png "$APP/"
cp fidget.html mute.js progress.js "$APP/"
(cd build && zip -qry Fidget.ipa Payload)
ls -la build/Fidget.ipa
