# Hero panel: "Same prompt, three design systems" — build plan

Status: agreed direction, not built. Replaces the playable kolam in the home hero.
Owner: Sai. Build with Claude Code on the Mac, from this doc.

## 1. Why this panel exists

The headline makes a claim: *Built for people. Read by agents. Proven in production.*
The hero panel's only job is to **prove that claim in about 10 seconds** to a hiring manager or recruiter, and to send the curious ones to a case study.

The kolam failed this: it needed a three-step metaphor (dot = rule, line = agent output, one line = success), and its win condition was number theory (coprime grid sides), not design-system work.

### Success criteria
- A recruiter understands it with no interaction and no prior knowledge.
- It is about Sai's real work, with real measured numbers.
- One interaction at most is needed; the point lands with zero.
- It leads into the ds-bench case study.
- Nothing from JPMorgan Chase. Works at 390 px. No regression in LCP/CLS. Keyboard and screen-reader complete.

## 2. The story in one line

*Agents build off-system UI. Give them the system's docs and they build on-system — and I measure the difference.*

Visitors pick one of three public design systems and see the same agent, same prompt, with and without that system's docs, with issues marked and counted.

## 3. The three systems

| Chip label | Why it's there | Implementation | Licence / brand notes |
|---|---|---|---|
| **SAP Fiori** (default) | Sai's 10+ years at SAP; German company | `@ui5/webcomponents-react` 2.x (Apache-2.0) | Fine to use. Plain name, no SAP logo. |
| **Telekom Scale** | German consumer brand; already in ds-bench | `@telekom/scale-components` 3.0.0-beta (open beta) | **Verify before shipping:** repo licence is listed as "other". Telekom brand assets (magenta, TeleNeo font, icons) may be restricted to Telekom products; the `-neutral` packages exist for others. Decide: show the Telekom-themed output in a screenshot only, or use neutral. |
| **Material** | The one everyone recognises | MUI (`@mui/material`, MIT) | Google's own `@material/web` is in maintenance mode, so use MUI and label it "Material (MUI)" in the footnote. Not part of the German leaderboard: add as an unranked system in ds-bench, like `shadcn-ui`. |

Salt (JPMorgan) is deliberately **out**: too close to the day job, adds little, and a public score of the employer's system needs sign-off.

Footnote on the panel: *Not affiliated with SAP, Deutsche Telekom or Google.*

## 4. The task

New ds-bench task **T13 — money-transfer form** (T01–T12 are taken; this one is locale-aware) (fintech, works in all three systems):

- Fields: from-account (select), recipient name, IBAN, amount (with currency), reference (optional), execution date.
- Validation: required fields, IBAN format, amount > 0 and ≤ available balance, date not in the past.
- States: inline field errors, one review/confirm step, success message, a page-level error only when the transfer is rejected.
- One primary action per view.

Write `tasks/T13/spec.md`, `checks.json` and `rubric.md` in the same shape as T01. Keep the spec vendor-neutral, as T01 does.

## 5. How the runs are made (ds-bench, no new method)

Use ds-bench's existing conditions:

- **Without** = **C0**: task spec + "Use design system X (package …)".
- **With** = **C1**: C0 + top-8 BM25 pages from that system's scraped public docs (≤12k tokens).

Protocol:
- Model: one pinned Claude model (record the exact ID), temperature 0, fixed system prompt.
- **N = 5 runs per system × condition.** The panel shows the run with the **median** issue count, never the best one. All runs are published in the ds-bench repo, so anyone can check.
- Needs `ANTHROPIC_API_KEY` on the Mac; ds-bench generation is currently `NOT_MEASURED` for exactly this reason.
- Systems to add: `material-mui` adapter (unranked). Fiori and Scale adapters exist; re-check the Scale pin (manifest uses the React proxy, which Telekom now marks as deprecated in favour of the custom elements directly).

## 6. What counts as an "issue" (shown on the panel)

Only deterministic checks on the hero, all from existing tiers:

| Issue shown to visitors | Source tier |
|---|---|
| Raw HTML control where the system has a component | T1 usage |
| Component or prop that doesn't exist in the system | T1 hallucination |
| Hard-coded colour / spacing / type instead of a token | T2 |
| Unlabelled field, unassociated error, keyboard trap, axe AA failure | T3 |

The panel shows a **count** and a short list in plain words. Tier names, weights and the LLM-judge rubric (T4) live only in the case study.

**Publication freeze:** show results only (outputs, issues, counts). Do not put anything about structural fingerprinting or minimal-edit remediation on the site or in ds-bench until counsel clears it.

## 7. Turning runs into the panel (keep the hero fast)

Do **not** load three component libraries into the home page.

1. A build-only route renders each recorded output with its real library, e.g. `/lab/render/[system]/[condition]` (excluded from sitemap, `noindex`).
2. A Playwright script screenshots each render at panel size, and records the bounding box of every issue.
3. Output per system × condition: one AVIF/WebP image (target < 40 KB) + `issues.json` (id, label, rule, doc link, box).
4. The hero loads only the selected system's two images; the others load on chip focus/hover.
5. Hero JS budget: < 15 KB gzipped; no layout shift (fixed aspect-ratio box).

## 8. The panel itself

Layout (same slot as the kolam, right column on desktop, below the CTAs on mobile):

```
Same prompt. Same model. One difference.
[ SAP Fiori ] [ Telekom Scale ] [ Material ]        ← radiogroup, Fiori selected

┌─────────────────────────────────────┐
│  snapshot of the agent's form       │  ← numbered markers on issues
│  ① ② ③ …                            │
└─────────────────────────────────────┘
( Without the docs | With the docs )                 ← one toggle, default: Without

Without the docs: 14 issues   With them: 2           ← always visible, real median numbers
① Plain <input> instead of the system's text field
② Hard-coded #1a73e8 instead of a colour token
③ IBAN field has no label
   …

Recorded run · Dec 2026 · Claude <model id> · median of 5
Rules from each system's public docs. Not affiliated with SAP, Deutsche Telekom or Google.
How I measure this →                                   ← /work/ds-bench
```

Behaviour:
- Default view is **Without**, markers on, so the problem is visible first; the numbers line makes the point even with zero interaction.
- Toggling to **With** cross-fades the image and markers (respect `prefers-reduced-motion`).
- The issue list is real text (not only markers), linked to markers by number, so screen readers and search engines get the content.
- Chips: arrow keys move, roving tabindex, `aria-checked`.
- Optional later: the existing **Hiring for** switch re-orders the issue list (Applied AI → count and method first; Design engineering → components and tokens first). Only after the basic panel works.
- Later still: a "Run it live" button on the case-study page (not the hero), rate-limited.

## 9. The kolam

- Remove `<Kolam />` from the hero.
- Move the playable version to `/playground` as its own small section (or an easter egg).
- Optionally keep a small static kolam mark in the footer as a signature.

## 10. Order of work

1. ds-bench: write T13 (spec, checks, rubric); add `material-mui` adapter; re-pin Scale.
2. Run C0 and C1, N = 5, for the three systems; publish runs + a results note in ds-bench.
3. Portfolio: build-only render route + Playwright capture script → images + `issues.json`.
4. Portfolio: hero panel component; swap out the kolam; move kolam to Playground.
5. Update `/work/ds-bench`: replace the EditorNote with the first real results and a link to the runs.
6. Check: 390 px and 1440 px screenshots, keyboard pass, axe, Lighthouse (LCP/CLS unchanged vs today), copy read-through.

## 11. Open decisions

- Telekom brand usage: themed screenshot vs neutral package (check the Scale LICENSE first).
- Which pinned Claude model to use for the runs.
- If C0 → C1 shows little improvement for a system, show it honestly anyway; that is itself a finding about doc quality.
