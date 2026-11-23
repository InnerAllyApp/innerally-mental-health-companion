#!/usr/bin/env bash
# InnerAlly ground-truth verifier — run from the repo root.
# Checks repo state against the skill library's 2026-07 baseline.
# Read-only: performs no mutations.
set -u
pass=0; warn=0

section() { printf "\n== %s ==\n" "$1"; }
ok()      { printf "  OK    %s\n" "$1"; pass=$((pass+1)); }
warnln()  { printf "  WARN  %s\n" "$1"; warn=$((warn+1)); }

[ -d src ] || { echo "ERROR: run from repo root (src/ not found)"; exit 2; }

section "1. NvcPrompt absence (descope check)"
if ls src/components/integrate/ 2>/dev/null | grep -qi nvc; then
  warnln "NvcPrompt-like file EXISTS — but the NVC feature is DEFERRED (S.N. 2026-07). Check for a revival decision; otherwise this violates scope."
else
  ok "NvcPrompt absent — consistent with the 2026-07 descope decision"
fi

section "2. Migration freshness"
newest=$(ls supabase/migrations/ 2>/dev/null | sort | tail -1)
echo "  newest migration: ${newest:-none}"
case "${newest:-}" in
  20250904*) ok "matches 2026-07 baseline (no schema work committed since V1 era)";;
  "")        warnln "no migrations directory found";;
  *)         warnln "newer migrations exist — data-and-privacy skill's live-state table may be stale";;
esac

section "3. V1 quarantine leak check (V2 code must not reference quarantined modules)"
leaks=$(grep -rn "useIntentions\|useUserSession\|VisionBoard\|AffirmationCard\|aiService\|useInnerAllyAI" src/ \
  --include="*.ts" --include="*.tsx" 2>/dev/null \
  | grep -v "src/hooks/useIntentions\|src/hooks/useUserSession\|src/components/VisionBoard\|src/components/AffirmationCard\|src/services/aiService\|src/hooks/useInnerAllyAI" || true)
if [ -n "$leaks" ]; then
  warnln "quarantined modules referenced outside their own files:"; echo "$leaks" | sed 's/^/        /'
else
  ok "no quarantine leaks in src/"
fi

section "4. Ghost-table references in V2 code"
ghosts=$(grep -rn "user_sessions\|'intentions'\|\"intentions\"\|'posts'\|\"posts\"" src/ \
  --include="*.ts" --include="*.tsx" 2>/dev/null \
  | grep -v "src/hooks/useIntentions\|src/hooks/useUserSession\|src/components/VisionBoard\|src/integrations/supabase/types.ts" || true)
if [ -n "$ghosts" ]; then
  warnln "ghost-table references outside quarantine/types:"; echo "$ghosts" | sed 's/^/        /'
else
  ok "no ghost-table references outside quarantine/types"
fi

section "5. External audio URLs (settled decision F-2: local hosting only)"
ext=$(grep -rn "https\?://" src/components/engage/ 2>/dev/null | grep -iE "\.mp3|\.ogg|\.wav|\.m4a|mynoise" || true)
if [ -n "$ext" ]; then warnln "external audio URL found:"; echo "$ext" | sed 's/^/        /'; else ok "no external audio URLs in engage/"; fi

section "6. Committed-secret spot check"
sec=$(git log -p 2>/dev/null | grep -iE "service_role|sk-[a-zA-Z0-9]{20}" | head -5 || true)
if [ -n "$sec" ]; then warnln "possible secret pattern in history — inspect manually"; else ok "no service_role/sk- patterns in history"; fi

printf "\nRESULT: %d OK, %d WARN\n" "$pass" "$warn"
echo "DB-side checks (run in Supabase SQL editor, cannot be scripted here):"
echo "  SELECT tablename, rowsecurity FROM pg_tables WHERE schemaname='public' ORDER BY tablename;"
echo "  SELECT tablename, policyname, cmd FROM pg_policies WHERE schemaname='public' ORDER BY tablename;"
exit 0
