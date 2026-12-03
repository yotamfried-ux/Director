## 2026-11-26 (content-producer-20261126185339)
- Product with no repo (AI Agent System): source is the n8n spec workflow; read via MCP, search the large JSON by note name. Honest status (not production ready, self-improvement unproven) drives the angle: trust, not outcome.
- Dark-mode secondary text needs >= #b4bddf; OCR reads "AI" as "Al" so the must-appear gate warns for that wordmark.
- Verified-claims table V1-V12 in products/ai-agent-system-shell.md is reusable for future variants.

## 2026-11-26 (marketing-20261126193400, business-week plan + insights analysis)
- Insights analysis: use medians and the largest post's share of reach; nulls are not-collected, not zero; same-topic posts can differ 13x so topic/hour need replicates. One outlier (72% of reach) in the demo file.
- Business-level runs (no product video) cannot pass the product gates; run finishes partial with skipped produce/verify and hand-linted drafts.
- hookscore.py does not rank Hebrew; hashtags capped at five on Instagram since Dec 2025.

## 2026-11-26 (marketing-20261126193736, AI Agent System benchmark clip)
- Marketable core from the n8n spec: evidence over agent claims, one request = one run, separate investigator/verifier roles, failure loop, runs only on request and stops for approval; no outcome numbers exist.
- qa-gate: end every scene drift with continuous linear motion, not an eased stop (frozen tail fail); keep dimmed text at opacity >= 0.5.
- Lint gate lints all drafts of the day against the product slug: product video runs fail it when other drafts exist; scope it per run.

## 2026-12-03 (marketing-20261203144846, three Tori reels)
- Start the shell with master=<real video path>, never a label: the verify gate runs qa-gate on it and produce checks files are written after the run starts.
- Remotion with swangle at concurrency 2 produced isolated corrupted frames; concurrency 1 gave clean renders. qa-gate flags them as two-frame hard cuts.
- Outro and holds need continuous linear motion (scale ~0.16/60 frames) or qa-gate fails a frozen tail.
- Python: pip installs went to 3.13 while python3 resolved to 3.11; tesseract needed apt-get update first.
