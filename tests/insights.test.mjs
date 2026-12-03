import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
const d = mkdtempSync(join(tmpdir(), "ins-")), env = { ...process.env, SOCIAL_DIR: d, NOW: "2026-12-03T10:00:00Z" };
const run = (...a) => spawnSync("node", ["scripts/social-insights.mjs", ...a], { encoding: "utf8", env });
const report = { fetchedAt: "2026-12-03T08:00:00Z", source: "Meta Insights (Graph API)", instagram: { error: null, username: "demo", followers: 1, posts: [{ id: "1", timestamp: "2026-11-26T20:00:00+0000", format: "REELS", hook: "demo", reach: 9, views: 23, likes: 1, comments: 0, saves: 0, shares: 0 }] }, facebook: { error: "x", posts: [] } };
const f = join(d, "r.json");
test("a small sample is analysed as no signal and the gate needs the quoted line", () => {
  writeFileSync(f, JSON.stringify(report));
  const r = run("ingest", f, "--run-dir", d);
  assert.equal(r.status, 0, r.stderr); assert.match(r.stdout, /No signal/);
  writeFileSync(join(d, "02-data.md"), "Q:results\nA: looks great\n");
  assert.equal(run("check", "--run-dir", d).status, 1);
  writeFileSync(join(d, "02-data.md"), "Q:results\nA: insights: posts_28d=1 reach_median=9 followers=1\n");
  assert.equal(run("check", "--run-dir", d).status, 0);
});
test("stale or failed insights are refused", () => {
  for (const bad of [{ ...report, fetchedAt: "2026-11-01T00:00:00Z" }, { ...report, instagram: { error: "token expired" } }]) {
    writeFileSync(f, JSON.stringify(bad)); assert.equal(run("ingest", f, "--run-dir", d).status, 1);
  }
});
