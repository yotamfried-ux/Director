#!/usr/bin/env node
// Real network numbers for the marketing agent. The numbers come from the read-only n8n workflow
// "Director: social insights (read only)" (G3BqrW19AImaYkZ8); this script never calls Meta itself.
//   ingest <report.json> --run-dir <dir>   validate the workflow's "Report" output, analyse it, store the snapshot
//   check  --run-dir <dir>                 gate: fresh snapshot exists and 02-data.md quotes its summary line
// Env: SOCIAL_DIR (business/social), NOW (tests)
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { join } from "node:path";
const [cmd, ...rest] = process.argv.slice(2);
const at = rest.indexOf("--run-dir"), runDir = at >= 0 ? rest[at + 1] : null;
const die = m => { console.error(m); process.exit(1); };
const now = process.env.NOW ? Date.parse(process.env.NOW) : Date.now();
const dir = process.env.SOCIAL_DIR ?? "business/social";
const med = xs => { if (!xs.length) return null; const s = [...xs].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
function validate(r) {
  if (!/Meta Insights/.test(r?.source ?? "")) die("not a Meta Insights report (source missing)");
  const age = now - Date.parse(r.fetchedAt);
  if (!(age > -36e5 && age < 24 * 36e5)) die(`insights are not fresh (fetchedAt ${r.fetchedAt})`);
  if (!r.instagram || r.instagram.error) die(`instagram insights failed: ${r.instagram?.error ?? "missing"}`);
}
function summarize(r) {
  const posts = r.instagram.posts ?? [], recent = posts.filter(p => now - Date.parse(p.timestamp) <= 28 * 864e5);
  const withReach = recent.filter(p => Number.isFinite(p.reach));
  return { posts, recent, withReach, line: `insights: posts_28d=${recent.length} reach_median=${med(withReach.map(p => p.reach)) ?? "n/a"} followers=${r.instagram.followers ?? "n/a"}` };
}
if (cmd === "ingest") {
  if (!rest[0] || !runDir) die("usage: ingest <report.json> --run-dir <dir>");
  const r = JSON.parse(readFileSync(rest[0], "utf8")); validate(r);
  const { posts, recent, withReach, line } = summarize(r);
  const usable = withReach.filter(p => p.reach >= 100);
  const last = posts.map(p => Date.parse(p.timestamp)).sort((a, b) => b - a)[0];
  const out = ["# Instagram insights analysis", "", line, `Fetched ${r.fetchedAt} (${r.source}). Account @${r.instagram.username}.`,
    `Days since last published post: ${last ? Math.floor((now - last) / 864e5) : "never published"}.`, "",
    "| date | format | hook | reach | views | views/reach | likes | comments | saves | shares |", "|---|---|---|---|---|---|---|---|---|---|",
    ...recent.map(p => `| ${p.timestamp.slice(0, 10)} | ${p.format} | ${String(p.hook).replace(/\|/g, "/")} | ${p.reach ?? "n/a"} | ${p.views ?? "n/a"} | ${p.reach ? (p.views / p.reach).toFixed(2) : "n/a"} | ${p.likes} | ${p.comments} | ${p.saves ?? "n/a"} | ${p.shares ?? "n/a"} |`), "",
    usable.length >= 5 ? `Medians over ${usable.length} posts with reach >= 100: reach ${med(usable.map(p => p.reach))}, saves+shares per reach ${(med(usable.map(p => (p.saves + p.shares) / p.reach)) * 100).toFixed(2)}%. Compare each post with these; no causal claims.`
      : `No signal: ${usable.length} posts with reach >= 100 (need 5). Do not rank hooks, formats or slots from these numbers.`,
    r.facebook?.error ? `Facebook: not available (${r.facebook.error}).` : `Facebook posts returned: ${r.facebook?.posts?.length ?? 0}.`,
    "Not measured: 3-second view rate, link clicks, follows per post.", ""].join("\n");
  mkdirSync(runDir, { recursive: true }); mkdirSync(dir, { recursive: true });
  writeFileSync(join(runDir, "insights.json"), JSON.stringify(r, null, 2));
  writeFileSync(join(runDir, "insights-analysis.md"), out);
  writeFileSync(join(dir, "posts.jsonl"), posts.filter(p => p.reach > 0).map(p => JSON.stringify({ id: p.id, date: p.timestamp.slice(0, 10), format: String(p.format).toLowerCase().replace("reels", "reel"), hook: p.hook, reach: p.reach, saves: p.saves ?? 0, shares: p.shares ?? 0, views: p.views, source: r.source })).join("\n") + "\n");
  console.log(out);
} else if (cmd === "check") {
  if (!runDir) die("usage: check --run-dir <dir>");
  const f = join(runDir, "insights.json");
  if (!existsSync(f)) die("no insights snapshot: run the n8n insights workflow and `social-insights.mjs ingest`");
  const r = JSON.parse(readFileSync(f, "utf8")); validate(r);
  const { line } = summarize(r), data = existsSync(join(runDir, "02-data.md")) ? readFileSync(join(runDir, "02-data.md"), "utf8") : "";
  if (!data.includes(line)) die(`02-data.md must quote the measured line under Q:results: ${line}`);
  console.log(`ok: ${line}`);
} else die("usage: social-insights.mjs ingest|check");
