#!/usr/bin/env bash
# Getero local smoke check — verifies core services respond before demos or CI handoff.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
cd "$ROOT"

API_URL="${API_URL:-http://localhost:4000}"
WEB_URL="${WEB_URL:-http://localhost:3000}"
AI_URL="${AI_URL:-http://localhost:8000}"
TIMEOUT="${SMOKE_TIMEOUT:-5}"

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

pass=0
fail=0
warn=0

log_pass() { echo -e "${GREEN}✓${NC} $1"; pass=$((pass + 1)); }
log_fail() { echo -e "${RED}✗${NC} $1"; fail=$((fail + 1)); }
log_warn() { echo -e "${YELLOW}!${NC} $1"; warn=$((warn + 1)); }

check_http() {
  local name="$1"
  local url="$2"
  local expect="${3:-200}"

  if command -v curl >/dev/null 2>&1; then
    local code
    code=$(curl -s -o /dev/null -w "%{http_code}" --connect-timeout "$TIMEOUT" "$url" 2>/dev/null || echo "000")
    if [[ "$code" == "$expect" ]] || [[ "$expect" == "any" && "$code" != "000" ]]; then
      log_pass "$name ($url → HTTP $code)"
    else
      log_fail "$name ($url → HTTP $code, expected $expect)"
    fi
  else
    log_warn "$name — curl not installed, skipping HTTP check"
  fi
}

echo "Getero smoke check"
echo "=================="
echo "API:  $API_URL"
echo "Web:  $WEB_URL"
echo "AI:   $AI_URL"
echo ""

# --- API ---
check_http "API health" "$API_URL/health" "200"
check_http "API ready" "$API_URL/ready" "any"
check_http "API docs" "$API_URL/docs" "200"

# --- Web ---
check_http "Web home" "$WEB_URL/" "200"
check_http "Web login" "$WEB_URL/login" "200"
check_http "Web dashboard" "$WEB_URL/dashboard" "200"

# --- AI service ---
check_http "AI health" "$AI_URL/health" "200"

# --- Optional: Postgres ---
if [[ -n "${DATABASE_URL:-}" ]]; then
  if command -v psql >/dev/null 2>&1; then
    if psql "$DATABASE_URL" -c "SELECT 1" >/dev/null 2>&1; then
      log_pass "Postgres connectivity"
    else
      log_fail "Postgres connectivity (DATABASE_URL set but query failed)"
    fi
  else
    log_warn "DATABASE_URL set but psql not installed"
  fi
else
  log_warn "DATABASE_URL not set — skipping Postgres check"
fi

# --- Optional: Redis ---
if [[ -n "${REDIS_URL:-}" ]]; then
  if command -v redis-cli >/dev/null 2>&1; then
    if redis-cli -u "$REDIS_URL" ping 2>/dev/null | grep -q PONG; then
      log_pass "Redis connectivity"
    else
      log_fail "Redis connectivity (REDIS_URL set but ping failed)"
    fi
  else
    log_warn "REDIS_URL set but redis-cli not installed"
  fi
else
  log_warn "REDIS_URL not set — skipping Redis check"
fi

# --- File structure sanity ---
for path in apps/api apps/web apps/ai-service packages/database; do
  if [[ -d "$ROOT/$path" ]]; then
    log_pass "Directory exists: $path"
  else
    log_fail "Missing directory: $path"
  fi
done

echo ""
echo "Summary: $pass passed, $fail failed, $warn warnings"

if [[ "$fail" -gt 0 ]]; then
  echo -e "${RED}Smoke check FAILED${NC}"
  exit 1
fi

echo -e "${GREEN}Smoke check PASSED${NC}"
exit 0
