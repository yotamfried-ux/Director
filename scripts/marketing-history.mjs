#!/usr/bin/env node
// Marketing runs start from main, but earlier runs may still sit on unmerged branches.
//   show                    learning log, experiments and run rows that exist only on other origin branches
//   check --day YYYY-MM-DD  exit 1 when another branch already holds drafts for that posting day
// Run `git fetch origin '+refs/heads/*:refs/remotes/origin/*'` first (this script tries to).
import { execFileSync } from "node:child_process";
const git = (...a) => { try { return execFileSync("git", a, { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }); } catch { return ""; } };
const [cmd, ...rest] = process.argv.slice(2);
if (git("remote").includes("origin")) git("fetch", "-q", "origin", "+refs/heads/*:refs/remotes/origin/*");
const base = git("rev-parse", "--verify", "-q", "origin/main").trim() ? "origin/main" : "main";
const current = git("rev-parse", "--abbrev-ref", "HEAD").trim();
const refs = git("for-each-ref", "--format=%(refname:short)", "refs/remotes/origin").split("\n")
  .filter(r => r && !["origin", "origin/HEAD", "origin/main", "origin/media-assets", `origin/${current}`].includes(r));
if (cmd === "show") {
  for (const r of refs) {
    const d = git("diff", `${base}...${r}`, "--", "business/knowledge/content-producer", "experiments/log.md", "business/metrics/shell-runs.jsonl");
    const added = d.split("\n").filter(l => l.startsWith("+") && !l.startsWith("+++")).map(l => l.slice(1));
    if (added.length) console.log(`## ${r}\n${added.join("\n")}\n`);
  }
} else if (cmd === "check") {
  const day = rest[rest.indexOf("--day") + 1];
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day ?? "")) { console.error("usage: check --day YYYY-MM-DD"); process.exit(2); }
  const dir = `business/social/drafts/${day}`;
  const hits = refs.filter(r => git("diff", "--name-only", `${base}...${r}`, "--", dir).trim());
  if (hits.length) { console.error(`a set for ${day} already exists on: ${hits.join(", ")}. Do not build another; report it.`); process.exit(1); }
  console.log(`no other set for ${day}`);
} else { console.error("usage: marketing-history.mjs show|check"); process.exit(2); }
