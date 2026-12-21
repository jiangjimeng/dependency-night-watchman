import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { scanRepo } from "../src/scout.js";
import { planTasks } from "../src/planner.js";
import { createState, loadState, nextPendingTask, saveState } from "../src/state.js";
import { applyFix } from "../src/fixer.js";
import { verify } from "../src/verifier.js";
import { morningReport } from "../src/reporter.js";
import { patrol } from "../src/cli.js";
import { summarize } from "../src/summary.js";

function fixture(scripts, readme) {
  const dir = mkdtempSync(join(tmpdir(), "watchman-"));
  writeFileSync(join(dir, "package.json"), JSON.stringify({ name: "x", scripts }));
  writeFileSync(join(dir, "README.md"), readme);
  return dir;
}

test("scout finds documented-but-missing (high) and undocumented (low)", () => {
  const dir = fixture({ build: "tsc", test: "node --test" }, "Run `npm run deploy` then `npm test`.\n");
  const findings = scanRepo(dir);
  assert.deepEqual(findings, [
    { kind: "existing-but-undocumented", name: "build", risk: "low" },
    { kind: "documented-but-missing", name: "deploy", risk: "high" },
  ]);
});

test("planner sorts high risk first with stable ids and actions", () => {
  const tasks = planTasks([
    { kind: "existing-but-undocumented", name: "build", risk: "low" },
    { kind: "documented-but-missing", name: "deploy", risk: "high" },
  ]);
  assert.equal(tasks[0].id, "task-deploy");
  assert.equal(tasks[0].action, "flag-for-human");
  assert.equal(tasks[1].action, "suggest-readme-fix");
});

test("state save/load round-trip and resume picks first pending", () => {
  const dir = fixture({}, "# x\n");
  const file = join(dir, "state.json");
  const state = createState("run-1", planTasks([
    { kind: "documented-but-missing", name: "a", risk: "high" },
    { kind: "existing-but-undocumented", name: "b", risk: "low" },
  ]), "2026-12-21T00:00:00.000Z");
  state.tasks[0].status = "skipped";
  saveState(file, state);
  const loaded = loadState(file);
  assert.equal(loaded.runId, "run-1");
  assert.equal(nextPendingTask(loaded).id, "task-b");
});

test("fixer documents a script once (idempotent) and never invents scripts", () => {
  const dir = fixture({ build: "tsc" }, "# x\n");
  const task = { id: "task-build", name: "build", action: "suggest-readme-fix" };
  assert.equal(applyFix(dir, task).changed, true);
  assert.equal(applyFix(dir, task).changed, false);
  assert.match(readFileSync(join(dir, "README.md"), "utf8"), /npm run build/);
  const human = applyFix(dir, { id: "task-deploy", name: "deploy", action: "flag-for-human" });
  assert.deepEqual(human, { changed: false, note: "needs human" });
});

test("summarize counts task statuses", () => {
  assert.deepEqual(
    summarize([{ status: "done" }, { status: "done" }, { status: "skipped" }, { status: "pending" }]),
    { total: 4, done: 2, skipped: 1, pending: 1 },
  );
});

test("reporter includes counts and task lines", () => {
  const state = createState("run-2", planTasks([
    { kind: "existing-but-undocumented", name: "build", risk: "low" },
  ]), "2026-12-21T00:00:00.000Z");
  state.tasks[0].status = "done";
  const report = morningReport(state);
  assert.match(report, /Done: 1/);
  assert.match(report, /task-build/);
});

test("patrol checkpoints and resumes after interruption (pull-the-plug)", () => {
  const dir = fixture({ build: "tsc", lint: "eslint ." }, "# x\nRun `npm run deploy`.\n");
  const stateFile = join(dir, "runs", "state.json");
  const quiet = () => {};
  // First run stops after one task, as if the plug was pulled.
  patrol({ dir, stateFile, maxTasks: 1, log: quiet });
  let state = loadState(stateFile);
  assert.equal(state.tasks.filter((t) => t.status === "pending").length, 2);
  // Restart resumes the same run instead of rescanning.
  const runId = state.runId;
  patrol({ dir, stateFile, log: quiet });
  state = loadState(stateFile);
  assert.equal(state.runId, runId);
  assert.equal(state.tasks.filter((t) => t.status === "pending").length, 0);
  assert.match(state.log.join("\n"), /resume run/);
  assert.equal(verify(dir).high, 1); // deploy still needs a human
});
