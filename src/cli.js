#!/usr/bin/env node
// Dependency Night Watchman CLI.
//   patrol [dir] [--state <file>] [--max-tasks <n>]
//   report [--state <file>]
// Patrol checkpoints state after every task; rerunning with the same state
// file resumes pending tasks instead of rescanning (pull-the-plug proof).
import { resolve } from "node:path";
import { scanRepo } from "./scout.js";
import { planTasks } from "./planner.js";
import { appendLog, createState, loadState, nextPendingTask, saveState } from "./state.js";
import { applyFix } from "./fixer.js";
import { verify } from "./verifier.js";
import { morningReport } from "./reporter.js";

function parseArgs(argv) {
  const args = { command: argv[0] ?? "patrol", dir: ".", state: null, maxTasks: Infinity };
  const rest = argv.slice(1);
  for (let i = 0; i < rest.length; i += 1) {
    if (rest[i] === "--state") args.state = rest[++i];
    else if (rest[i] === "--max-tasks") args.maxTasks = Number(rest[++i]);
    else if (!rest[i].startsWith("--")) args.dir = rest[i];
  }
  args.dir = resolve(args.dir);
  args.state = resolve(args.state ?? "runs/state.json");
  return args;
}

export function patrol({ dir, stateFile, maxTasks = Infinity, log = console.log }) {
  let state = loadState(stateFile);
  if (state && nextPendingTask(state)) {
    log(appendLog(state, `resume run ${state.runId} from ${stateFile}`));
  } else {
    const findings = scanRepo(dir);
    const runId = `run-${new Date().toISOString().replace(/[:.]/g, "-")}`;
    state = createState(runId, planTasks(findings));
    log(appendLog(state, `scout found ${findings.length} finding(s) in ${dir}`));
  }
  saveState(stateFile, state);

  let processed = 0;
  let task = nextPendingTask(state);
  while (task && processed < maxTasks) {
    const result = applyFix(dir, task);
    task.status = task.action === "flag-for-human" ? "skipped" : "done";
    task.note = result.note;
    log(appendLog(state, `${task.id}: ${task.status} (${result.note})`));
    saveState(stateFile, state); // checkpoint after EACH task
    processed += 1;
    task = nextPendingTask(state);
  }

  const check = verify(dir);
  log(appendLog(state, `verify: high=${check.high} low=${check.low} ok=${check.ok}`));
  saveState(stateFile, state);
  return state;
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.command === "patrol") {
    patrol({ dir: args.dir, stateFile: args.state, maxTasks: args.maxTasks });
  } else if (args.command === "report") {
    const state = loadState(args.state);
    if (!state) {
      console.error(`no state file at ${args.state} — run patrol first`);
      process.exitCode = 1;
      return;
    }
    process.stdout.write(morningReport(state));
  } else {
    console.error("usage: cli.js patrol [dir] [--state <file>] | report [--state <file>]");
    process.exitCode = 2;
  }
}

if (import.meta.url === `file://${process.argv[1]}`) main();
