// State: crash-safe checkpointing. Every write goes to a temp file in the
// same directory and is renamed over the target, so a killed process never
// leaves a half-written state file behind (pull-the-plug resume).
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

export function createState(runId, tasks, startedAt = new Date().toISOString()) {
  return {
    runId,
    startedAt,
    tasks: tasks.map((task) => ({ ...task, status: "pending", note: null })),
    log: [],
  };
}

export function loadState(file) {
  if (!existsSync(file)) return null;
  return JSON.parse(readFileSync(file, "utf8"));
}

export function saveState(file, state) {
  mkdirSync(dirname(file), { recursive: true });
  const tmp = `${file}.tmp-${process.pid}`;
  writeFileSync(tmp, `${JSON.stringify(state, null, 2)}\n`);
  renameSync(tmp, file);
}

export function nextPendingTask(state) {
  return state.tasks.find((task) => task.status === "pending") ?? null;
}

export function appendLog(state, message, at = new Date().toISOString()) {
  const line = `${at} ${message}`;
  state.log.push(line);
  return line;
}
