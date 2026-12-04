#!/usr/bin/env bash
# Exports the exercise animations. Usage: build-exercise.sh [id...]
# Set RENDERS=<dir> to also write check renders to <dir>/<id>/.
set -euo pipefail
cd "$(dirname "$0")/../.."
BLENDER=${BLENDER:-/Applications/Blender.app/Contents/MacOS/Blender}
# default: every exercise, by the name of its exported files
[ $# -gt 0 ] || set -- $(python3 -c "
import json, glob
print(*sorted({(lambda e: e.get('asset') or e['motion']['type'])(json.load(open(f))) for f in glob.glob('src/exercises/*.json')}))")
mkdir -p public/exercises .cache/exercise
for id in "$@"; do
  echo "== $id"
  "$BLENDER" -b --factory-startup --disable-autoexec .cache/template/Z-Anatomy/Startup.blend \
    --python-exit-code 1 --python tools/convert/exercise.py -- "$PWD" "$PWD/.cache/exercise" "$id" ${RENDERS:+"$RENDERS/$id"} \
    > ".cache/exercise-$id.log" 2>&1 || { tail -30 ".cache/exercise-$id.log"; exit 1; }
  grep -E '^(NOTE|REPORT|DONE)' ".cache/exercise-$id.log"
  npx gltf-transform meshopt ".cache/exercise/$id.glb" "public/exercises/$id.glb" >/dev/null
  cp ".cache/exercise/$id.json" "public/exercises/$id.json"
done
ls -l public/exercises
