#!/bin/bash
# Run from the TruckingCostr AU Git checkout. No API keys or passwords required.
set -euo pipefail
umask 077
fail() { printf '%s\n' "$*" >&2; exit 1; }
usage='Usage: bash release/ios-app-store.sh unsigned VERSION BUILD | export VERSION BUILD APPLE_TEAM_ID'
mode=${1:-}
version=${2:-}
build=${3:-}
team=${4:-}
case "$mode" in
  unsigned) [[ $# -eq 3 ]] || fail "$usage" ;;
  export)   [[ $# -eq 4 && "$team" =~ ^[A-Z0-9]{10}$ ]] || fail "$usage" ;;
  *) fail "$usage" ;;
esac
[[ "$version" =~ ^(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)$ ]] || fail 'Use a numeric version such as 1.0.0.'
[[ "$build" =~ ^[1-9][0-9]{0,3}(\.[0-9]{1,2}){0,2}$ ]] || fail 'Supply a positive build number, for example 1 or 1.0.2.'
[[ "$(uname -s)" == Darwin ]] || fail 'Run on macOS with Xcode 26 or later.'
xcode_version=$(xcodebuild -version)
[[ $xcode_version =~ ^Xcode[[:space:]]+([0-9]+) && ${BASH_REMATCH[1]} -ge 26 ]] || fail 'Select Xcode 26 or later.'
node -e 'process.exit(Number(process.versions.node.split(".")[0]) >= 22 ? 0 : 1)' || fail 'Use Node.js 22 or later.'
cd "$(git rev-parse --show-toplevel)"
[[ -f capacitor.config.json && -f scripts/configure-native.mjs ]] || fail 'Wrong Git checkout.'
commit=$(git rev-parse --verify HEAD)
dest=$(mktemp -d "$HOME/TruckingCostr-iOS-$mode-$version-$build.XXXXXX")
tmp=$(mktemp -d "${TMPDIR:-/tmp}/truckingcostr-ios.XXXXXX")
trap 'rm -rf -- "$tmp"' EXIT
printf 'Building committed source %s\nOutput directory %s\n' "$commit" "$dest"
printf '%s\n' "$commit" > "$dest/commit.txt"
git archive --format=tar "$commit" | tar -xf - -C "$tmp"
cd "$tmp"
bundle=au.com.truckingcostr.app
[[ "$(node -p "require('./capacitor.config.json').appId")" == "$bundle" ]] || fail 'Unexpected Capacitor app ID.'
npm ci --include=dev --no-audit --no-fund
npm run build:web
./node_modules/.bin/cap add ios
./node_modules/.bin/cap sync ios
node scripts/configure-native.mjs ios
archive="$dest/TruckingCostr.xcarchive"
signing=(CODE_SIGNING_ALLOWED=NO CODE_SIGNING_REQUIRED=NO)
if [[ $mode == export ]]; then
  signing=(-allowProvisioningUpdates CODE_SIGN_STYLE=Automatic "DEVELOPMENT_TEAM=$team")
fi
xcodebuild -project ios/App/App.xcodeproj -scheme App -configuration Release \
  -destination 'generic/platform=iOS' -archivePath "$archive" -derivedDataPath "$tmp/DerivedData" \
  "MARKETING_VERSION=$version" "CURRENT_PROJECT_VERSION=$build" "${signing[@]}" archive

verify_app() {
  local app="$1" info="$1/Info.plist"
  [[ "$(plutil -extract CFBundleIdentifier raw "$info")" == "$bundle" ]] || fail 'Bundle ID mismatch.'
  [[ "$(plutil -extract CFBundleShortVersionString raw "$info")" == "$version" ]] || fail 'Version mismatch.'
  [[ "$(plutil -extract CFBundleVersion raw "$info")" == "$build" ]] || fail 'Build number mismatch.'
  [[ "$(plutil -extract CFBundleSupportedPlatforms.0 raw "$info")" == iPhoneOS ]] || fail 'Expected a device build.'
  plutil -lint "$app/PrivacyInfo.xcprivacy"
  [[ -s "$app/public/index.html" && -s "$app/public/native-bridge.js" ]] || fail 'Missing app assets.'
}
verify_app "$archive/Products/Applications/App.app"
if [[ $mode == unsigned ]]; then
  printf 'Unsigned Release build checked. Cannot upload to Apple.\n%s\n' "$archive"
  exit 0
fi
cat > "$dest/ExportOptions.plist" <<PLIST
<?xml version="1.0" encoding="UTF-8"?>
<plist version="1.0"><dict>
  <key>method</key><string>app-store-connect</string>
  <key>destination</key><string>export</string>
  <key>signingStyle</key><string>automatic</string>
  <key>teamID</key><string>$team</string>
  <key>manageAppVersionAndBuildNumber</key><false/>
  <key>uploadSymbols</key><false/>
</dict></plist>
PLIST
xcodebuild -exportArchive -archivePath "$archive" -exportOptionsPlist "$dest/ExportOptions.plist" \
  -exportPath "$dest/export" -allowProvisioningUpdates
set -- "$dest"/export/*.ipa
[[ $# -eq 1 && -s "$1" ]] || fail 'Expected one exported IPA.'
ditto -x -k "$1" "$tmp/extracted"
app="$tmp/extracted/Payload/App.app"
verify_app "$app"
codesign --verify --deep --strict "$app"
identity=$(codesign -dv --verbose=4 "$app" 2>&1)
grep -Fqx "TeamIdentifier=$team" <<< "$identity" || fail 'Signing team mismatch.'
grep -Eq '^Authority=(Apple Distribution|iPhone Distribution):' <<< "$identity" || fail 'Expected an Apple distribution signature.'
printf 'Signed IPA checked locally. No upload or submission was performed.\n%s\n' "$1"
