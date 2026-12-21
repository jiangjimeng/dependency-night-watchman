// Created by Tirion (session sess_1d846fbc0a867258, qwen3:1.7b via local
// Ollama); Muse fixed a missing closing brace and formatted it. See
// BUILD-LOG.md.
export function summarize(tasks) {
  const s = { total: tasks.length, done: 0, skipped: 0, pending: 0 };
  for (const t of tasks) {
    if (t.status in s) s[t.status]++;
  }
  return s;
}
