// Reporter: the morning report a human reads with coffee.
import { summarize } from "./summary.js";

export function morningReport(state) {
  const counts = summarize(state.tasks);
  const lines = [
    `# Morning report — ${state.runId}`,
    "",
    `Started: ${state.startedAt}`,
    `Done: ${counts.done} · Skipped: ${counts.skipped} · Pending: ${counts.pending}`,
    "",
    "## Tasks",
    "",
  ];
  if (state.tasks.length === 0) lines.push("- (no findings — repo is consistent)");
  for (const task of state.tasks) {
    const note = task.note ? ` — ${task.note}` : "";
    lines.push(`- [${task.status}] ${task.id} (${task.kind}, risk ${task.risk})${note}`);
  }
  lines.push("", "## Log", "");
  for (const line of state.log) lines.push(`- ${line}`);
  return `${lines.join("\n")}\n`;
}
