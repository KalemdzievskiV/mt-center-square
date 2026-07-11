#!/bin/sh
set -e

# Runs as root. A mounted volume (Railway attaches one at /data) arrives owned
# by root, so the non-root `node` user the app runs as cannot write photos into
# it. Fix ownership of the upload directory here, at boot, once the volume is
# actually mounted — a build-time chown is masked by the later mount.
UPLOAD_DIR="${UPLOAD_DIR:-/data/uploads}"
mkdir -p "$UPLOAD_DIR"
chown -R node:node "$UPLOAD_DIR" 2>/dev/null || true

# Drop root and run the app as node.
exec gosu node "$@"
