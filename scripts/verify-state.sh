#!/usr/bin/env bash
# Verify the current state of the Rive + PWA + Pause feature integration.
# Run from the project root:  ./scripts/verify-state.sh
#
# Exits non-zero if any check fails. Runs a production build and probes the
# preview server, so it takes ~15-30 seconds.

set -u
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT" || exit 2

PASS=0
FAIL=0
say_ok()   { printf "  \033[32m✓\033[0m %s\n" "$1"; PASS=$((PASS+1)); }
say_fail() { printf "  \033[31m✗\033[0m %s\n" "$1"; FAIL=$((FAIL+1)); }
header()   { printf "\n\033[1m%s\033[0m\n" "$1"; }

check_file()    { [ -f "$1" ] && say_ok "file exists: $1" || say_fail "missing file: $1"; }
check_grep()    { grep -q "$2" "$1" 2>/dev/null && say_ok "$1 contains: $2" || say_fail "$1 missing: $2"; }
check_not_grep(){ grep -q "$2" "$1" 2>/dev/null && say_fail "$1 still contains (should not): $2" || say_ok "$1 does not contain: $2"; }

# ---------------------------------------------------------------------------
header "1. Source files present"
check_file src/components/shared/RiveAnimation.tsx
check_file src/components/shared/OfflineNotice.tsx
check_file src/components/shared/PauseToggle.tsx
check_file src/hooks/useReducedMotion.ts
check_file scripts/copy-rive-wasm.mjs

# ---------------------------------------------------------------------------
header "2. Rive wiring"
check_grep src/main.tsx "RuntimeLoader.setWasmUrl('/rive.wasm')"
check_grep src/components/anchor/FireGazing.tsx "RiveAnimation"
check_grep src/components/engage/LayeredSoundscapeSoothe.tsx "RiveAnimation"

# ---------------------------------------------------------------------------
header "3. Pause feature wiring"
check_grep src/components/shared/RiveAnimation.tsx "paused"
check_grep src/components/shared/Timer.tsx "paused"
check_grep src/components/anchor/FireGazing.tsx "PauseToggle"
check_grep src/components/engage/LayeredSoundscapeSoothe.tsx "PauseToggle"
check_grep src/components/anchor/FireGazing.tsx "ctx.suspend"
check_grep src/components/engage/LayeredSoundscapeSoothe.tsx "ctx.suspend"

# ---------------------------------------------------------------------------
header "4. Offline notice wiring"
check_grep src/App.tsx "OfflineNotice"

# ---------------------------------------------------------------------------
header "5. Static assets present (source)"
check_file public/rive.wasm
check_file public/rive/sample.riv
check_file public/pwa-192x192.png
check_file public/pwa-512x512.png

# ---------------------------------------------------------------------------
header "6. Dependencies + scripts"
check_grep package.json '"@rive-app/react-canvas"'
check_grep package.json '"vite-plugin-pwa"'
check_grep package.json '"postinstall"'

# ---------------------------------------------------------------------------
header "7. Vite PWA config"
check_grep vite.config.ts "VitePWA"
check_grep vite.config.ts "riv,wasm"
check_grep vite.config.ts "navigateFallback"

# ---------------------------------------------------------------------------
header "8. Build succeeds and precaches Rive assets"
if npm run build >/tmp/verify-build.log 2>&1; then
  say_ok "npm run build succeeded"
else
  say_fail "npm run build failed (see /tmp/verify-build.log)"
fi
check_file dist/sw.js
check_file dist/manifest.webmanifest
check_file dist/rive.wasm
check_file dist/rive/sample.riv
check_file dist/pwa-192x192.png
check_grep dist/sw.js "rive.wasm"
check_grep dist/sw.js "sample.riv"

# ---------------------------------------------------------------------------
header "9. Lint has no NEW errors in touched files"
TOUCHED="src/components/shared/RiveAnimation.tsx src/components/shared/Timer.tsx src/components/shared/PauseToggle.tsx src/components/shared/OfflineNotice.tsx src/hooks/useReducedMotion.ts src/components/anchor/FireGazing.tsx src/components/engage/LayeredSoundscapeSoothe.tsx src/main.tsx src/App.tsx"
LINT_OUT=$(npx eslint $TOUCHED 2>&1)
ERR_COUNT=$(printf "%s" "$LINT_OUT" | grep -Eo "[0-9]+ error" | head -1 | awk '{print $1}')
ERR_COUNT=${ERR_COUNT:-0}
if [ "$ERR_COUNT" -eq 0 ]; then
  say_ok "no lint errors in touched files ($ERR_COUNT)"
else
  say_fail "$ERR_COUNT lint errors in touched files"
  printf "%s\n" "$LINT_OUT" | tail -20
fi

# ---------------------------------------------------------------------------
header "10. Preview server serves PWA + Rive assets"
# Kill any stale preview then start fresh
pkill -f "vite preview" 2>/dev/null
sleep 1
(npm run preview >/tmp/verify-preview.log 2>&1 &)
sleep 3
PORT=$(grep -oE "localhost:[0-9]+" /tmp/verify-preview.log | head -1 | grep -oE "[0-9]+")
PORT=${PORT:-4173}
BASE="http://localhost:$PORT"
node -e "
const paths=['/','/manifest.webmanifest','/sw.js','/rive.wasm','/rive/sample.riv','/pwa-192x192.png'];
(async()=>{
  let failed=0;
  for(const p of paths){
    try{
      const r=await fetch('$BASE'+p);
      if(r.ok) console.log('  \\x1b[32m✓\\x1b[0m 200 <-', p);
      else { console.log('  \\x1b[31m✗\\x1b[0m',r.status,'<-',p); failed++; }
    }catch(e){ console.log('  \\x1b[31m✗\\x1b[0m ERR',p,e.message); failed++; }
  }
  process.exit(failed?1:0);
})();
" && PASS=$((PASS+1)) || FAIL=$((FAIL+1))
pkill -f "vite preview" 2>/dev/null

# ---------------------------------------------------------------------------
header "Summary"
printf "  Passed: %d\n  Failed: %d\n\n" "$PASS" "$FAIL"
if [ "$FAIL" -gt 0 ]; then
  printf "\033[31mVerification FAILED\033[0m\n"
  exit 1
fi
printf "\033[32mAll checks passed\033[0m\n"

printf "\n\033[1mManual (browser) checks still to do:\033[0m\n"
printf "  - /anchor: Rive fire renders; pause control appears after 60s; pausing freezes animation + audio + timer.\n"
printf "  - /engage: after 'Start soundscape', pause control appears when elapsed >= 60s; also halts audio layering.\n"
printf "  - DevTools > Rendering > prefers-reduced-motion: reduce -> static fallback shown on /anchor.\n"
printf "  - DevTools > Application > Service Workers > Offline -> app shell + Rive still play; OfflineNotice banner appears with 988/911.\n"
