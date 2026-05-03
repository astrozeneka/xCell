#!/bin/bash
set -e

ICON_PATH="./iconset.icon"
OUTPUT_PATH="./src-tauri/icons"
PLIST_PATH="$OUTPUT_PATH/assetcatalog_generated_info.plist"

# --- Step 1: Compile Assets.car + rendered PNGs (ios/, android/) via actool ---
actool "$ICON_PATH" --compile "$OUTPUT_PATH" \
  --output-format human-readable-text --notices --warnings --errors \
  --output-partial-info-plist "$PLIST_PATH" \
  --app-icon Icon --include-all-app-icons \
  --enable-on-demand-resources NO \
  --development-region en \
  --target-device mac \
  --minimum-deployment-target 26.0 \
  --platform macosx

rm -f "$PLIST_PATH"

# --- Step 2: Build iconset.icns from the actool-rendered 1024x1024 iOS PNG ---
# actool renders the Icon Composer effects into ios/AppIcon-512@2x.png (1024x1024).
# macOS applies the squircle mask at display time, so a square source is correct here.
SOURCE="$OUTPUT_PATH/ios/AppIcon-512@2x.png"
ICONSET_TMP="$(mktemp -d)/icon.iconset"
mkdir -p "$ICONSET_TMP"

sips -z 16   16   "$SOURCE" --out "$ICONSET_TMP/icon_16x16.png"      > /dev/null
sips -z 32   32   "$SOURCE" --out "$ICONSET_TMP/icon_16x16@2x.png"   > /dev/null
sips -z 32   32   "$SOURCE" --out "$ICONSET_TMP/icon_32x32.png"      > /dev/null
sips -z 64   64   "$SOURCE" --out "$ICONSET_TMP/icon_32x32@2x.png"   > /dev/null
sips -z 128  128  "$SOURCE" --out "$ICONSET_TMP/icon_128x128.png"    > /dev/null
sips -z 256  256  "$SOURCE" --out "$ICONSET_TMP/icon_128x128@2x.png" > /dev/null
sips -z 256  256  "$SOURCE" --out "$ICONSET_TMP/icon_256x256.png"    > /dev/null
sips -z 512  512  "$SOURCE" --out "$ICONSET_TMP/icon_256x256@2x.png" > /dev/null
sips -z 512  512  "$SOURCE" --out "$ICONSET_TMP/icon_512x512.png"    > /dev/null
cp "$SOURCE"                      "$ICONSET_TMP/icon_512x512@2x.png"

iconutil -c icns "$ICONSET_TMP" -o "$OUTPUT_PATH/iconset.icns"
rm -rf "$(dirname "$ICONSET_TMP")"

# --- Step 3: icon.png required by Tauri's generate_context!() at compile time ---
sips -z 512 512 "$SOURCE" --out "$OUTPUT_PATH/icon.png" > /dev/null

echo "Done. Run \`npx tauri build\` to build the app."
