#!/usr/bin/env bash
# Creates the standalone application (Python included) for the current system, in dist/.
# Usage: packaging/package.sh, with requirements-dev.txt installed.
set -euo pipefail
cd "$(dirname "$0")/.."

version=$(sed -n 's/^version = "\(.*\)"/\1/p' pyproject.toml)
name="Calendrier-Avent"
rm -rf dist build
mkdir -p dist

case "$(uname -s)" in
  Linux) system="linux-x64" separator=":" icon=packaging/icon.png ;;
  Darwin) system="macos" separator=":" icon=packaging/icon.icns ;;
  *) system="windows" separator=";" icon=packaging/icon.ico ;;
esac

data_options=()
for folder in advent/content/data advent/static advent/templates; do
  data_options+=(--add-data "$PWD/$folder$separator$folder")
done

pyinstaller launcher.py --noconfirm --name "$name" --icon "$PWD/$icon" --specpath build --distpath build/app \
  --collect-submodules advent --collect-submodules config --collect-submodules whitenoise "${data_options[@]}"
cp LICENSE CREDITS.md advent/static/licenses/THIRD_PARTY_NOTICES.txt "build/app/$name/"

if [ "$system" = windows ]; then
  powershell -NoProfile -Command \
    "Compress-Archive -Path 'build/app/$name' -DestinationPath 'dist/$name-$version-$system.zip'"
else
  tar -czf "dist/$name-$version-$system.tar.gz" -C build/app "$name"
fi
ls -lh dist
