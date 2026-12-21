# 6-hour unattended night run plan

Hard rule: real continuous >= 6h, timestamped logs, no fake logs.

- Start target: 2026-12-22 23:00 Beijing, end >= 2026-12-23 05:00.
  Absolute latest start: 2026-12-23 18:00 (deadline 2026-12-24 02:29).
- Command: `OMEGA_BIN=<omega> scripts/night-run.sh 6`
  Omega drives each cycle as an agent turn (local Ollama model, no key);
  the patrol CLI checkpoints state after every task.
- Work per cycle: patrol a fresh copy of a rotating fixture repo
  (planted README/script mismatches) plus `npm test`. Real fixes, real
  flags-for-human, real test runs — no sleep-padding.
- Evidence in `runs/<runId>/`: wrapper.log (cycle timestamps), log.jsonl
  (patrol log lines), state-<cycle>.json checkpoints, cycles.md (Omega
  notes), test.log, morning-report.md. Commit evidence to the public repo
  after the run.
- Pull-the-plug proof (short test before the real run, filmed for demo):
  start patrol with `--max-tasks 1`, kill/restart, rerun with the same
  state file and show it resumes pending tasks. Covered by an automated
  test too. Do NOT kill the real 6h run.
- Machine: local Ollama model stays loaded, other heavy work off
  (7.8 GiB RAM), disable sleep for the run window.
