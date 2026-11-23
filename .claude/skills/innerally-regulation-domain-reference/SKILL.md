---
name: innerally-regulation-domain-reference
description: The nervous-system and therapeutic theory a mid-level engineer lacks, exactly as it applies to InnerAlly — why body-first, what the five pathways do physiologically, the ANCHOR→ENGAGE→INTEGRATE→REFLECT arc, entrainment, interoception risk, Big Trust, and self-compassion research. Load when designing or modifying pathway content, when copy or interaction choices need a therapeutic rationale, or when evaluating whether a proposed feature could harm a dysregulated user.
---

# Regulation Domain Reference (as applied in InnerAlly)

This is not a psychology textbook. It is the minimum theory needed to make safe, correct product decisions *in this app*. Terms are defined once, at first use.

## Why body-first

When a person is emotionally **dysregulated** (their arousal is outside the range where they can think and choose flexibly), the brain's executive functions are partially suppressed — cognition-first tools ("reframe the thought," "rate your mood") demand exactly the capacity that's offline. InnerAlly therefore enters through the **body**: sensation location and energy level are askable even when reflection isn't. This is the product's founding bet and the reason the first two screens ask *where* and *how much*, not *what emotion*.

Corollary for engineers: any feature that front-loads reading, choosing among many options, or self-analysis contradicts the founding bet. That's why choice minimalism (≤2–3 options) is a safety invariant, not a style preference.

## The two-axis routing model

- **Body location** — where the sensation sits (chest, throat, stomach, limbs, head…).
- **Energy level** — two values only, labeled **"Overwhelming"** (hyper-arousal: too activated) and **"Low Energy"** (hypo-arousal: shut down). The labels were deliberately chosen over "Too much/Too little," which implied the user's feelings were wrong.

The pair maps to a suggested pathway (`src/lib/pathwayAlgorithm.ts`). The suggestion is overridable — **suggest-don't-dictate** — because *agency* is itself regulating (see Big Trust below), and because the two-axis model is knowingly lossy: it cannot distinguish, e.g., anxious chest-tightness from grief chest-heaviness. Misroutes are made non-harmful at the pathway layer (every pathway is safe for every state), not by making routing smarter.

## The five pathways

| Pathway | For | Physiological intent |
|---|---|---|
| SOOTHE | Overwhelming, seeking calm | Down-regulate: slow breath, soften attention |
| RELEASE | Overwhelming with charge that needs to move | Discharge activation safely (movement, breath, sound) |
| GROUND | Untethered / dissociative drift | Re-anchor to present via external senses |
| MOBILIZE | Low Energy needing gentle activation | Up-regulate carefully without spiking |
| TRANSFORM | Ready to work with the feeling | Meaning-making; includes a gentle routing suggestion + self-regulating anchor on-ramp (no hard prerequisite gate) |

**RELEASE vs MOBILIZE** is the pair engineers confuse: both involve movement, but RELEASE *discharges existing* charge (state: overwhelmed) while MOBILIZE *generates* activation (state: shut down). Copy and pacing differ accordingly. Both use the **binary-path structure** (two equal doors, no default highlighted).

## The arc: ANCHOR → ENGAGE → INTEGRATE → REFLECT

1. **ANCHOR** — arrive; a low-demand sensory focus (SOOTHE: fire gazing).
2. **ENGAGE** — the active regulation practice (SOOTHE: layered soundscape).
3. **INTEGRATE** — consolidate: self-assessment (1–10), then Success path (≥8: identity message + optional NVC reflection) or Support path (<8: further regulation, never framed as failure).
4. **REFLECT** — light meaning capture.

The **sequence itself is the intervention**: order is load-bearing (never put reflection before regulation). The ≥8 threshold is an explicit hypothesis pending user research.

**NVC** (Nonviolent Communication) here = a short observation→feeling→need reflection designed for the Success path only, when capacity has returned. Feature status: DEFERRED by scope decision (S.N., 2026-07) — designed, not built.

## Fire gazing and entrainment

**Entrainment**: rhythmic biological processes synchronize to external rhythms. The SOOTHE anchor animates an organic flame whose motion embeds a slow breathing cadence; the user's breath entrains **without any instruction to breathe**. This bypasses the resistance/defensiveness explicit instructions provoke ("breathe deeply" can itself trigger a defiance or failure response). It is the system's most innovative component and an unproven hypothesis (see frontier FR-1 in `innerally-research-methodology`). Engineering consequence: flame animation *timing* is therapeutic content — changing its cadence is a copy-equivalent change (Rule 1 territory), not a visual tweak.

## Interoception risk

**Interoception** = sensing internal body states. Body-first design leans on it, but for trauma-affected users, *sustained inward attention can intensify distress*. Mitigations already designed in: body selection is brief and concrete (location, not open-ended scanning); GROUND deliberately uses **external** orienting; every beat has an exit. When evaluating new features: anything that extends inward attention dwell time needs an audit pass.

## Frameworks behind the language

- **Big Trust (Dr. Shade)** — Acceptance, Agency, Autonomy, Adaptability. Product translations: acceptance-before-change copy ordering; overridable suggestions (agency); no forced sequences or hard gates (autonomy); multiple pathways (adaptability).
- **Self-compassion (Neff)** — self-kindness over self-judgment; common humanity; mindfulness. Product translation: the Support path never frames <8 as failure; copy is witness-not-cheerleader (see `innerally-copy-and-voice`).

## When NOT to use this skill
For concrete wording rules and examples, use `innerally-copy-and-voice`. For the audit procedure that applies this theory to a feature, use `innerally-safety-audit-playbook`. For code structure, use `innerally-architecture-contract`.

## Provenance and maintenance
- Sources: V2 Reconciled PRD, pathway-tradeoff-audit.md, soothe-storyboard.md, S.N.'s design decisions on record (2025-12 → 2026-07). Framework attributions (Shade, Neff) are as adopted by the project.
- Volatile items: the ≥8 threshold and entrainment efficacy are hypotheses (stamped 2026-07); update here when user research lands.
- Re-verify pathway/label wording against `src/components/selection/EnergyLevelSelector.tsx` and `PathwaySuggestion.tsx` before quoting labels in new copy.
