#!/usr/bin/env sh
# Deletes stale per-checkout screenshot caches next to the current one.
# Usage: sh scripts/gc-screenshot-caches.sh <cache-base> <current-cache-dir>
# A cache is stale when its .root marker names a checkout that no longer exists, or when it has
# no marker and nothing in it changed for more than 7 days. Without flock only the first rule
# applies. Caches in use (lock held) are skipped. On any doubt the cache is kept.
set -u
base=$1
current=$2
have_flock=0
command -v flock >/dev/null 2>&1 && have_flock=1

for dir in "$base"/screenshots-*; do
  [ -d "$dir" ] && [ ! -L "$dir" ] || continue
  [ "$dir" = "$current" ] && continue
  if [ -f "$dir/.root" ]; then
    root=$(cat "$dir/.root" 2>/dev/null) || continue
    [ -n "$root" ] && [ ! -e "$root" ] || continue
    # Gone only when its parent is there and readable: an unmounted volume or an
    # unreadable path (EACCES) also fails -e, and must keep the cache.
    parent=$(dirname "$root")
    [ -d "$parent" ] && [ -r "$parent" ] && [ -x "$parent" ] || continue
  else
    [ "$have_flock" = 1 ] || continue
    # shortcut: directory mtimes only move when entries are added, so a long-lived cache
    # that was not reinstalled counts as idle. Upgrade if a marker-less cache is deleted in use.
    # Fail closed: a find error (EACCES, unknown option) keeps the cache. No -quit, so BSD find works;
    # -maxdepth 1 keeps the output small.
    recent=$(find "$dir" -maxdepth 1 -mtime -7 -print 2>/dev/null) || continue
    [ -z "$recent" ] || continue
  fi
  if [ "$have_flock" = 1 ] && [ -e "$dir/.lock" ]; then
    flock -n -x "$dir/.lock" rm -rf "$dir" || continue
  else
    rm -rf "$dir"
  fi
done
exit 0
