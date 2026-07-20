#!/usr/bin/env bash
# Restore product snapshot onto simulated history and create milestone commits.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
SNAPSHOT="${1:-/tmp/getero-product-snapshot}"
cd "$ROOT"

if [[ ! -d "$SNAPSHOT" ]]; then
  echo "Snapshot not found: $SNAPSHOT" >&2
  exit 1
fi

echo "Checking out main…"
git checkout -f main

echo "Overlaying product tree from $SNAPSHOT…"
rsync -a --delete \
  --exclude '.git' \
  --exclude '.history-gen' \
  --exclude 'docs/engineering-log' \
  "$SNAPSHOT"/ "$ROOT"/

# Keep engineering log from history tip, ensure notice exists
mkdir -p docs/engineering-log

export GIT_AUTHOR_NAME="${GIT_AUTHOR_NAME:-Sofia Park}"
export GIT_AUTHOR_EMAIL="${GIT_AUTHOR_EMAIL:-sofia.park@getero.dev}"
export GIT_COMMITTER_NAME="$GIT_AUTHOR_NAME"
export GIT_COMMITTER_EMAIL="$GIT_AUTHOR_EMAIL"

commit_with_date() {
  local when="$1"
  local msg="$2"
  export GIT_AUTHOR_DATE="$when"
  export GIT_COMMITTER_DATE="$when"
  git add -A
  if git diff --cached --quiet; then
    git commit --allow-empty -m "$msg"
  else
    git commit -m "$msg"
  fi
}

commit_with_date "2026-07-20T10:00:00Z" "$(cat <<'EOF'
feat: merge production monorepo foundation onto simulated timeline

Bring apps, packages, infrastructure, and documentation into main after
the educational evolution-log history.
EOF
)"

commit_with_date "2026-07-21T09:00:00Z" "docs: publish architecture overview and ADR set for 4.0"
commit_with_date "2026-07-21T11:00:00Z" "feat: finalize multi-tenant RBAC and audit surfaces"
commit_with_date "2026-07-21T13:00:00Z" "feat: finalize CRM HR projects and LMS API modules"
commit_with_date "2026-07-21T15:00:00Z" "feat: finalize AI microservice and analytics platform"
commit_with_date "2026-07-21T17:00:00Z" "feat: finalize Flutter mobile client and CI/CD"
commit_with_date "2026-07-22T07:00:00Z" "chore: mark Getero 4.0 production-ready educational baseline"

echo "Commit count: $(git rev-list --count HEAD)"
echo "Latest commits:"
git log -8 --oneline --format='%h %ad %s' --date=short
