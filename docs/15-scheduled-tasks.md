# Business agents: scheduled tasks and current state (snapshot 2026-12-03)

The scheduled tasks live in Yotam's Claude account, not in git. This file is their record.
**All of them were disabled on 2026-12-03 at Yotam's request** (disabled, not deleted).
Scope: the business-management agents only. The n8n development agent system is separate and is not covered here.

## Agents
| Agent | Job | Definition | Registry cron (Asia/Jerusalem) | Scheduled task |
|---|---|---|---|---|
| marketing | plan, reels, posts, network data analysis | charters/marketing.json, routines/agents/marketing.md | 23 16 * * * | yes, disabled |
| auditor | independent audit, approval queue, weekly research | charters/auditor.json, routines/agents/auditor.md | 47 9 * * 4 | two, both disabled |
| projects-scout | freelance projects and recurring needs | charters/projects-scout.json, routines/agents/projects-scout.md | 12 9 * * 3 | none found |
| product-customers | paying customers for existing products | charters/product-customers.json, routines/agents/product-customers.md | 34 9 * * 2 | none found |
| sales | leads, pricing, quotes | charters/sales.json, routines/agents/sales.md | event | none found |

Charters are under `agents/`. Shared: `agents/registry.json`, `agents/shell.json`, `agents/results-spec.json`, `routines/agents/_common.md`, `.claude/skills/`, `.claude/agents/`.
The older ten/eight-agent lists in `docs/11-agents.md` and `routines/README.md` are superseded.

## Scheduled tasks
All ran on model claude-sonnet-5-5, new session per run, automatic approval.

| Task id | Name | Cron | State before 2026-12-03 |
|---|---|---|---|
| trig_01Df5mdKqWjDLd4s3nrKJuKK | Director: marketing (daily, next day's 3 posts) [cloud+D2R] | 23 16 * * * | enabled |
| trig_01Dz9F5pwAfR3nm8BpQfVHMC | Director: auditor (weekly audit + Claude-practice research) [cloud+D2R] | 47 9 * * 4 | enabled |
| trig_015h4Pe6zbZCRmd9coshm3jM | Director: auditor (weekly audit + Claude-practice research) | 47 9 * * 4 | enabled (older duplicate; do not re-enable) |
| trig_01TZEssfoFMSgUAUPYTQzsGc | Director: marketing (daily, next day's 3 posts) | 23 16 * * * | already disabled (older version) |

## Prompts

### marketing (trig_01Df5mdKqWjDLd4s3nrKJuKK)
```
Step 0 (preflight, before anything else): run `test -n "$D2R_BASE_URL" && test -n "$D2R_AGENT_SECRET" && echo D2R_ENV_OK || echo D2R_ENV_MISSING` (never print the values). If D2R_ENV_MISSING: stop, do not prepare anything, and finish with ONE short Hebrew message saying the run FAILED because the D2R variables are missing in this environment. Otherwise continue.

In the Director repo (yotamfried-ux/Director; clone it if it is not present, work on a fresh branch from main) run: node scripts/agent-shell.mjs prompt --agent marketing  and follow the printed instructions exactly (the Agent Shell: mandatory stages, evidence checks, gates, closing check). Role: marketing for the whole business; each afternoon prepare the NEXT POSTING DAY's THREE REELS (from 2026-11-29; if tomorrow is earlier than that, use 2026-11-29; never skip a day after it), following routines/agents/marketing.md ('Daily batch for tomorrow') and business/social/rules.md. Yotam's decision (27 Nov 2026): REELS ONLY (vertical 9:16 video, 1080x1920, 10-20 s), three per day, no static image posts or carousels. Each reel is different in angle and shows real product screens or Remotion motion graphics with the product's real labels (demo data labelled 'נתוני דמו'), a hook in the first 2 seconds, Hebrew on-screen captions, and music only from the CC0 library (music-selection skill) or silent. Build each reel with the video skills (remotion-product-video, video-qa, whatsapp-export for the final H.264/AAC faststart encode); do not reuse an earlier promo cut as-is. Renders are slow: use `scripts/render-draft.sh` first, then a full render with `--gl=swangle --concurrency=2`, poll in short loops, never one long sleep. If you cannot reach the quality bar for all three, deliver fewer and say why; never fall back to static images.

Approval happens on the D2R Management site (finance.d2ryf.com, screen 'אישורים'), NOT in chat. Required delivery, all of it:
1. Encode each reel to MP4 and a poster WebP (without text) for it.
2. The asset folder is gitignored: put each final file (and poster) on the `media-assets` branch with `git add -f` (a worktree is fine), push it, and use its https://raw.githubusercontent.com/yotamfried-ux/Director/media-assets/<path> URL as fileUrl/posterUrl (D2R accepts only raw.githubusercontent.com / media.githubusercontent.com). Keep each file under 50 MB. Check each URL returns HTTP 200 before sending.
3. Send the three reels as `publication` records (use NEW keys, e.g. tori-reel-YYYY-MM-DD-p1..p3, so they never collide with earlier image drafts) plus one `digest` record with `node scripts/d2r-ingest.mjs <records.json> --send` (fields: marketing.md step 5 and _common.md; captionIg/captionFb exactly as drafted, slots A 07:45 / B 12:30 / C 20:30 Asia/Jerusalem). The records file holds no personal data and is not committed.
4. Verify delivery: the send must print HTTP 200 with the added count; if it does not, the run is `failed`, say so and keep the records file in the report. Never describe reels as waiting for approval unless the send succeeded.
Draft only otherwise: never publish, queue, approve, spend or connect anything. Commit drafts/metrics on a branch and open a draft PR as before. Talk to Yotam in Hebrew; finish with one short Hebrew message: how many reels wait for approval on the site and the latest approval time (the day before the posting day). A run that is not closed with agent-shell.mjs finish counts as failed.
```

### auditor (trig_01Dz9F5pwAfR3nm8BpQfVHMC)
```
Step 0 (preflight): run `test -n "$D2R_BASE_URL" && test -n "$D2R_AGENT_SECRET" && echo D2R_ENV_OK || echo D2R_ENV_MISSING` (never print the values). If D2R_ENV_MISSING, say in the final Hebrew message that the owner digest could not be sent and the run is partial; still do the audit.

In the Director repo (yotamfried-ux/Director; clone it if it is not present) run: node scripts/agent-shell.mjs prompt --agent auditor  and follow the printed instructions exactly (the Agent Shell: mandatory stages, evidence checks, gates, closing check). Role: independent audit of every agent, plus the approval queue and blocked-agent watch, plus the weekly Claude-practice research (routines/agents/auditor.md) that proposes upgrades to Engineering-OS and our agents as pull requests. Send the owner digest to D2R Management (node scripts/d2r-ingest.mjs <file> --send, see routines/agents/_common.md) and only claim it was sent if the send printed HTTP 200. Never merge, publish, send posts, spend, install or connect anything. Talk to Yotam in Hebrew; finish with one short Hebrew message. A run that is not closed with agent-shell.mjs finish counts as failed.
```

### Older versions (superseded)
The older marketing and auditor tasks used the same shell command without the D2R preflight; the older marketing task asked for approval in chat.

## Related n8n workflows (publishing)
`Director: publish queue (scheduled, approved posts only)` (mbJ38tzuKzuOJzNa), `Director: publish reel (R2 + Meta, gated)` (i4Az4fAx3psqEE3x), `Director: social publish (simulation)` (fQAniktyb1EQOi9m) and `Director: social insights (read only)` (G3BqrW19AImaYkZ8) were all inactive on 2026-12-03. See `routines/n8n-social-workflow.md`.

## Not yet on main
Branch `auditor/2026-12-03-weekly-b` holds unmerged changes to the marketing charter, the marketing and auditor routines, the agent shell and the insights scripts. Review and merge before re-enabling.

## Re-enabling
Enable trig_01Df5mdKqWjDLd4s3nrKJuKK and trig_01Dz9F5pwAfR3nm8BpQfVHMC only.
