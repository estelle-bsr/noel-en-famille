#!/usr/bin/env bash
# Creates the standalone application (Python included) for the current system, in dist/.
# Usage: packaging/package.sh, with requirements-dev.txt installed.
set -euo pipefail
cd "$(dirname "$0")/.."

version=$(sed -n 's/^version = "\([^"]*\)".*/\1/p' pyproject.toml)
name="Noel-en-Famille"
rm -rf dist build
mkdir -p dist
root=$PWD

case "$(uname -s)" in
  Linux) system="linux-x64" separator=":" icon=packaging/icon.png ;;
  Darwin) system="macos" separator=":" icon=packaging/icon.icns ;;
  *)
    system="windows" separator=";" icon=packaging/icon.ico
    # PyInstaller needs D:/folder, while Git Bash writes /d/folder.
    root=$(pwd -W)
    export MSYS_NO_PATHCONV=1
    ;;
esac

data_options=()
for folder in advent/content/data advent/static advent/templates; do
  data_options+=(--add-data "$root/$folder$separator$folder")
done

pyinstaller launcher.py --noconfirm --name "$name" --icon "$root/$icon" --specpath build --distpath build/app \
  --collect-submodules advent --collect-submodules config --collect-submodules whitenoise "${data_options[@]}"
cp LICENSE CREDITS.md advent/static/licenses/THIRD_PARTY_NOTICES.txt "build/app/$name/"

if [ "$system" = windows ]; then
  powershell -NoProfile -Command \
    "Compress-Archive -Path 'build/app/$name' -DestinationPath 'dist/$name-$version-$system.zip'"
else
  tar -czf "dist/$name-$version-$system.tar.gz" -C build/app "$name"
fi
ls -lh dist
