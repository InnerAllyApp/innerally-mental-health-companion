---
name: innerally-build-and-run
description: How to recreate the InnerAlly development environment from scratch, run the app, work with the Lovable/Cursor/Claude Code toolchain, and avoid the known environment traps (dual lockfiles, types drift, edge-function secrets). Load at the start of any session that will run, build, or set up the project, or when the app won't start.
---

# InnerAlly Build & Run

## Stack (verified from repo tree, 2026-07)

Vite + React + TypeScript, shadcn/ui + Tailwind, scaffolded by Lovable (`vite_react_shadcn_ts`, commit `79dfca7`, 2025-08-14). Backend: Supabase (Postgres/RLS/Auth/Edge Functions). Planned animation: Rive web runtime `@rive-app/react-canvas` + Blender-baked sprite-sheets (pipeline not yet built).

## From zero to running

```bash
git clone <repo-url> && cd innerally-mental-health-companion
npm install
npm run dev        # Vite default → http://localhost:5173
```
`VERIFY (2026-07): script names assumed from Lovable's standard Vite scaffold; confirm with: cat package.json | python3 -c "import json,sys; print(json.load(sys.stdin)['scripts'])"` — if scripts differ, update this file.

Environment variables: the client needs `VITE_SUPABASE_URL` and the anon key (historically `VITE_SUPABASE_PUBLISHABLE_KEY`). These are public-by-design values; check `src/integrations/supabase/client.ts` for whether they are read from env or inlined before assuming a `.env` is required. **Never** put a service_role key in any client env.

## TRAP: two lockfiles

The repo contains **both** `bun.lockb` and `package-lock.json` (verified 2026-07). Lovable environments have used bun; local sessions used npm. Rule: **pick npm, ignore `bun.lockb`, do not regenerate or commit bun lockfile changes.** If dependency behavior differs between Lovable preview and local dev, the dual-lockfile split is suspect #1. Long-term fix (needs S.N. approval): delete one lockfile.

## TRAP: types drift

`src/integrations/supabase/types.ts` is generated from the live DB and was historically re-synced by hand (commits `a07d552`, `280a330`). After ANY migration, regenerate types; if TypeScript errors reference missing tables/columns that the dashboard shows, types are stale, not the DB.

## The three-tool workflow

| Tool | Role | Discipline |
|---|---|---|
| Lovable | Original scaffold + early V1 iteration; commits as "Approve tool use"/"Changes" | Largely historical; avoid parallel edits in Lovable and locally — merge conflicts with generated files are painful |
| Claude Code / Cursor | Current implementation surface | All change-control rules apply; sessions start by loading `innerally-change-control` |
| Supabase dashboard | Inspection ONLY since Rule 6 (2026-07) | Schema changes go through committed migrations; dashboard is for verification queries |

## Edge functions

Two exist (both V1-era, quarantined): `supabase/functions/ai-chat/` (OpenAI; reads `OPENAI_API_KEY` via `Deno.env.get`) and `supabase/functions/voice-memo-choice/`. Config: `supabase/config.toml`. Do not extend them (Rule 5); if a V2 feature needs an edge function, create a new one.

## PWA layer

Design of record (PWA Phase 1.5 addendum): standalone display mode, service worker with `autoUpdate`, `NetworkOnly` strategy for all Supabase calls, precache for static assets (JS/CSS/`.riv`/WASM). `VERIFY (2026-07): PWA implementation status in code is unconfirmed — check: grep -n "VitePWA\|workbox" vite.config.ts package.json` — if absent, the PWA layer is designed-not-built; treat as such and don't debug "service worker issues" that can't exist yet.

## Deploy

Historically Lovable-hosted preview. `dist/` exists in the working tree (build output). `VERIFY (2026-07): current deploy target unconfirmed — ask S.N. before assuming any production environment exists.`

## When NOT to use this skill
For DB specifics use `innerally-data-and-privacy`. For runtime bugs use `innerally-debugging-playbook`. For the animation pipeline plan, see `innerally-architecture-contract` (decisions) and the `rive-web-pwa.md` reference doc.

## Provenance and maintenance
- File/tooling facts verified against GitHub tree + commit history, 2026-07. Items marked `VERIFY` could not be confirmed without file contents (repo was re-privatized); resolve each VERIFY in the first Claude Code session and delete the marker.
- Re-verify stack basics: `ls | grep -E "vite.config|tailwind.config|bun.lockb|package-lock"`.
