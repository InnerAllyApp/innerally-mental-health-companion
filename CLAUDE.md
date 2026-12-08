# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

> [!WARNING]
> **Do not run `supabase db push` until follow-ups 1–2 (reconciling the May migrations with the live database) are done. Applying them as they are can break session saving.**
>
> Follow-up 1: the live `events` and `sessions` tables were created by hand in February. The May migrations use `IF NOT EXISTS`, so they skip those tables, which are still missing columns the code expects. Follow-up 2: the `updated_at` trigger must not be applied until `sessions.updated_at` exists. Details: `supabase/migrations/README.md`.

## Primary Project

The main codebase is at `repos/innerally-mental-health-companion/` — a React/TypeScript mental health companion app built with Vite, shadcn-ui, Tailwind CSS, and Supabase.

## Commands

All commands run from `repos/innerally-mental-health-companion/`:

```sh
npm run dev       # Start dev server at localhost:8080
npm run build     # Production build
npm run lint      # ESLint
npm run preview   # Preview production build
```

There are no tests configured in this project.

## Architecture

### User Flow (Page Sequence)
The app guides users through a linear wellness session:
1. `/` (Index) → Landing/hero page
2. `/auth` → Supabase email auth
3. `/select-body` → User picks where they feel sensation in their body
4. `/select-energy` → User picks their energy level
5. `/suggestion` → App computes and shows the recommended pathway
6. `/anchor` → Timed anchoring exercise (~3 min)
7. `/engage` → Main activity (~12 min)
8. `/integrate` → Reflection and session completion

### Pathway Algorithm (`src/lib/pathwayAlgorithm.ts`)
The core logic maps `BodyLocation × EnergyLevel → PathwayType`. Five pathways exist: `soothe`, `release`, `ground`, `mobilize`, `transform`. Each has a configured anchor method, engage activity, and integrate message. This file is the source of truth for all pathway content.

### State Management
- **`SessionContext`** (`src/contexts/SessionContext.tsx`): Holds the entire in-progress session state (body location, energy level, pathway, engage choices, outcome). Persists to Supabase `sessions` table; falls back to local state if DB write fails.
- **`AuthContext`** (`src/hooks/useAuth.tsx`): Wraps Supabase auth with `user`, `session`, `loading`, and `signOut`.
- **React Query**: Used for server-state data fetching elsewhere in the app.

### Backend (Supabase)
- **Database**: `sessions` and `events` tables track user sessions and analytics events.
- **Edge Functions** (Deno, in `supabase/functions/`):
  - `ai-chat`: Calls OpenAI API for affirmation generation, journal analysis, and healing focus suggestions. Requires `OPENAI_API_KEY` env var. Includes keyword-based crisis detection that bypasses the LLM and returns 988/crisis resources directly.
  - `voice-memo-choice`: Separate function for voice memo handling.
- **Client**: `src/integrations/supabase/client.ts` — auto-generated, do not edit manually.

### Component Organization
- `src/components/ui/` — shadcn-ui primitives (do not modify directly; regenerate with shadcn CLI)
- `src/components/anchor/`, `engage/`, `integrate/`, `selection/`, `shared/` — feature-specific components organized by session step
- Pages in `src/pages/` are thin wrappers that render a single feature component

### Path Alias
`@/` resolves to `src/` (configured in `vite.config.ts`). Always use `@/` imports rather than relative paths when importing across directories.

### AI Safety Pattern
All AI calls in `src/services/aiService.ts` have hard-coded fallback responses. The edge function also performs crisis keyword detection before calling OpenAI. Any new AI features must maintain both the client-side fallback and the server-side crisis detection pattern.
