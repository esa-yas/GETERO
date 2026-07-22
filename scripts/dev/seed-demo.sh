#!/usr/bin/env bash
# Seed demo data for local Getero development (database + optional vector index).
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
cd "$ROOT"

SEED_PROFILE="${SEED_PROFILE:-demo}"
SKIP_MIGRATE="${SKIP_MIGRATE:-0}"
SKIP_AI="${SKIP_AI:-0}"

echo "Getero demo seed"
echo "================"
echo "Profile: $SEED_PROFILE"
echo ""

if [[ "$SKIP_MIGRATE" != "1" ]]; then
  echo "→ Running database migrations…"
  if [[ -f packages/database/package.json ]]; then
    (cd packages/database && npx prisma migrate deploy 2>/dev/null || npx prisma db push)
  else
    echo "  Warning: packages/database not found, skipping migrations"
  fi
fi

echo "→ Seeding database…"
if [[ -f packages/database/prisma/seed.ts ]]; then
  (cd packages/database && npx tsx prisma/seed.ts)
elif [[ -f packages/database/prisma/seed.js ]]; then
  (cd packages/database && node prisma/seed.js)
else
  echo "  Warning: no seed script found at packages/database/prisma/seed.ts"
fi

if [[ "$SEED_PROFILE" == "demo" ]]; then
  echo "→ Demo profile: Acme Industrial org with CRM, HR, and billing fixtures"
  echo "  Default login: admin@getero.local / ChangeMe!Admin1"
fi

if [[ "$SEED_PROFILE" == "education" ]]; then
  echo "→ Education profile: extended LMS history"
  if [[ -f scripts/history/generate_educational_history.py ]]; then
    python3 scripts/history/generate_educational_history.py --apply 2>/dev/null || \
      python3 scripts/history/generate_educational_history.py || true
  fi
fi

if [[ "$SKIP_AI" != "1" && -n "${AI_SERVICE_URL:-http://localhost:8000}" ]]; then
  echo "→ Checking AI service for ingest readiness…"
  if command -v curl >/dev/null 2>&1; then
    code=$(curl -s -o /dev/null -w "%{http_code}" "${AI_SERVICE_URL}/health" 2>/dev/null || echo "000")
    if [[ "$code" == "200" ]]; then
      echo "  AI service healthy — run document ingest separately if needed"
    else
      echo "  AI service not reachable (HTTP $code) — skipping vector seed"
    fi
  fi
fi

echo ""
echo "Demo seed complete."
echo ""
echo "Next steps:"
echo "  1. Start services: pnpm dev (or docker compose up)"
echo "  2. Run smoke check: ./scripts/dev/smoke-check.sh"
echo "  3. Open web app:   ${NEXT_PUBLIC_APP_URL:-http://localhost:3000}"
