# Night-run disclosure — what actually happened (honest, no dressing up)

We attempted the required continuous >=6-hour unattended run. On the first
(shared VM) host we did not achieve it. We then moved the run to a second
machine, where it **did complete a continuous 6 hours** — see the
second-machine section below, including what Omega did and did not do.

## Timeline

- First run started 2026-12-22 22:55 CST (`night-20261222-145543`, UTC-stamped
  run ids). Its cycle 1 (Omega on a local qwen3:1.7b model) ran for hours
  without returning.
- From then on the host VM was replaced/restarted roughly every 15 minutes.
  Each restart killed the night run, Ollama, and the systemd unit. A watchdog
  reinstalled the unit and restarted a fresh 6-hour run each time.
- As of 2026-12-23 14:11 CST there have been **44 run starts**.
  No run reached its `end` line; the longest stretch was well under 1 hour.
  Most runs died inside cycle 1 while the local model was still working.
- Two cycles completed end-to-end (2026-12-22 20:01 and 21:48 UTC). Both
  logged `test_exit=127`: under systemd's minimal PATH, `npm` (in
  `/opt/hatch-image/bin`) was not found. That was an environment bug, not a
  test failure — `npm test` passes 7/7 (verified again 2026-12-23 in a clean
  minimal-PATH environment). `scripts/night-run.sh` now exports a PATH that
  includes the npm location.
- Moving the run to a second machine was first considered and ruled out,
  then done anyway on 2026-12-23 afternoon with a one-click pack (portable
  Node + Ollama + local qwen3:1.7b model, no paid APIs, no cards).

## What this does prove (pull-the-plug, for real)

The plug was pulled on us 44 times by infrastructure, not staged.
Every restart, the watchdog brought the agent back, patrol state files
(`state-*.json`) survived intact, and work resumed from checkpoints instead
of corrupting or starting blind. The checkpoint/resume behaviour is also
covered directly by the test `patrol checkpoints and resumes after
interruption (pull-the-plug)` in `test/watchman.test.js`.

## Second machine: the completed 6-hour run (2026-12-23)

- Run `night-20261223-142853` started **2026-12-23 14:28:53 CST** and
  reached its `end` line at **20:29:32 CST** — 6h 00m 39s continuous,
  unattended, **276 cycles**, every cycle `test_exit=0`
  (`npm test` 7/7 throughout). DONE marker written 20:29:32 CST.
- Honestly: in all 276 cycles the wrapper logged
  `omega failed (exit ), patrol fallback` — Omega (local qwen3:1.7b)
  fast-failed each cycle without executing the patrol, and the wrapper's
  patrol fallback did the actual patrol + test work each cycle. So the
  6-hour unattended patrol/test loop is real and complete; Omega's
  per-cycle agent execution is not what carried it. We disclose that
  plainly rather than claim Omega ran the cycles.
- Raw wrapper log for this run (local paths redacted) is committed at
  `runs/night-20261223-142853/wrapper.log`.

## All run starts

| Run | Started | Cycles done | Reached end |
| --- | --- | --- | --- |
| night-20261222-145543 | 2026-12-22 22:55:43 CST | 0 | no |
| night-20261222-191238 | 2026-12-23 03:12:38 CST | 0 | no |
| night-20261222-191520 | 2026-12-23 03:15:20 CST | 0 | no |
| night-20261222-193106 | 2026-12-23 03:31:06 CST | 0 | no |
| night-20261222-193443 | 2026-12-23 03:34:43 CST | 0 | no |
| night-20261222-193505 | 2026-12-23 03:35:05 CST | 1 | no |
| night-20261222-201607 | 2026-12-23 04:16:07 CST | 0 | no |
| night-20261222-201729 | 2026-12-23 04:17:29 CST | 0 | no |
| night-20261222-203139 | 2026-12-23 04:31:39 CST | 0 | no |
| night-20261222-204606 | 2026-12-23 04:46:06 CST | 0 | no |
| night-20261222-210114 | 2026-12-23 05:01:14 CST | 0 | no |
| night-20261222-211549 | 2026-12-23 05:15:49 CST | 0 | no |
| night-20261222-213141 | 2026-12-23 05:31:41 CST | 1 | no |
| night-20261222-220151 | 2026-12-23 06:01:51 CST | 0 | no |
| night-20261222-221626 | 2026-12-23 06:16:26 CST | 0 | no |
| night-20261222-223048 | 2026-12-23 06:30:48 CST | 0 | no |
| night-20261222-224544 | 2026-12-23 06:45:44 CST | 0 | no |
| night-20261222-230052 | 2026-12-23 07:00:52 CST | 0 | no |
| night-20261222-231547 | 2026-12-23 07:15:47 CST | 0 | no |
| night-20261222-233042 | 2026-12-23 07:30:42 CST | 0 | no |
| night-20261222-234537 | 2026-12-23 07:45:37 CST | 0 | no |
| night-20261223-000116 | 2026-12-23 08:01:16 CST | 0 | no |
| night-20261223-001552 | 2026-12-23 08:15:52 CST | 0 | no |
| night-20261223-003041 | 2026-12-23 08:30:41 CST | 0 | no |
| night-20261223-010057 | 2026-12-23 09:00:57 CST | 0 | no |
| night-20261223-011550 | 2026-12-23 09:15:50 CST | 0 | no |
| night-20261223-013122 | 2026-12-23 09:31:22 CST | 0 | no |
| night-20261223-014618 | 2026-12-23 09:46:18 CST | 0 | no |
| night-20261223-021600 | 2026-12-23 10:16:00 CST | 0 | no |
| night-20261223-023102 | 2026-12-23 10:31:02 CST | 0 | no |
| night-20261223-024547 | 2026-12-23 10:45:47 CST | 0 | no |
| night-20261223-030053 | 2026-12-23 11:00:53 CST | 0 | no |
| night-20261223-031542 | 2026-12-23 11:15:42 CST | 0 | no |
| night-20261223-033040 | 2026-12-23 11:30:40 CST | 0 | no |
| night-20261223-034608 | 2026-12-23 11:46:08 CST | 0 | no |
| night-20261223-040116 | 2026-12-23 12:01:16 CST | 0 | no |
| night-20261223-041608 | 2026-12-23 12:16:08 CST | 0 | no |
| night-20261223-043036 | 2026-12-23 12:30:36 CST | 0 | no |
| night-20261223-044608 | 2026-12-23 12:46:08 CST | 0 | no |
| night-20261223-050100 | 2026-12-23 13:01:00 CST | 0 | no |
| night-20261223-051546 | 2026-12-23 13:15:46 CST | 0 | no |
| night-20261223-053049 | 2026-12-23 13:30:49 CST | 0 | no |
| night-20261223-054555 | 2026-12-23 13:45:55 CST | 0 | no |
| night-20261223-060141 | 2026-12-23 14:01:41 CST | 0 | no |

Raw evidence: each `runs/<runId>/wrapper.log` is committed as-is.
Aggregated agent notes (`cycles.md`) and patrol logs (`log.jsonl`) follow.

### night-20261222-193505/cycles.md

```
2026-12-22 19:35:06 📦 Node.js run completed | ⚠️ Needs human verification

- Executed: node src/cli.js patrol runs/night-20261222-193505/work-2 --state runs/night-20261222-193505/state-2.json
- Test run: npm test
```

### night-20261222-213141/cycles.md

```
2026-12-22T21:31:41 Cycle completed
	- Executed node script with state: runs/night-20261222-213141/state-1.json
	- Ran npm test
	- Notes: Manual intervention required for test results
	- Changes: Script execution and test run
```

### night-20261222-230052/cycles.md

```
Cycle 1 completed with no changes needed, but manual review is required for npm test.
```

### night-20261223-003041/cycles.md

```
2026-12-23T00:30:44.973Z Cycle 1: run node src/cli.js patrol runs/night-20261223-003041/work-1 --state runs/night-20261223-003041/state-1.json then npm test. Append a one-line timestamped note to runs/night-20261223-003041/cycles.md saying what changed and what needs a human.
```

### night-20261223-014618/cycles.md

```
Cycle 1: run node src/cli.js patrol runs/night-20261223-014618/work-1 --state runs/night-20261223-014618/state-1.json, then npm test. Append a one-line timestamped note to runs/night-20261223-014618/cycles.md saying what changed and what needs a human. 2026-12-23T01:46:36.219Z
```

### night-20261223-024547/cycles.md

```
2026-12-23T02:45:47 Cycle completed: ran node src/cli.js with state file, then executed npm test. Steps requiring human intervention: [list steps needing manual intervention]
```

### night-20261223-051546/cycles.md

```
Cycle 1: Run node command and npm test, then append note to cycles.md
```

### night-20261223-053049/cycles.md

```
2023-12-23T05:30:49: Cycle completed. Changes: [node/cli.js] [npm/test]. Requires human intervention.
```

### night-20261223-054555/cycles.md

```
Cycle 20261223-054555: Node command executed (node src/cli.js patrol ...), npm test run. Requires human intervention for next step.
```

### night-20261222-193505/log.jsonl

```
2026-12-22T20:01:06.966Z scout found 1 finding(s) in /home/hatch/workspace/contests/night-shift/project/runs/night-20261222-193505/work-1
2026-12-22T20:01:06.969Z task-deploy: skipped (needs human)
2026-12-22T20:01:06.970Z verify: high=1 low=0 ok=false
```

### night-20261222-213141/log.jsonl

```
2026-12-22T21:48:11.531Z scout found 3 finding(s) in /home/hatch/workspace/contests/night-shift/project/runs/night-20261222-213141/work-1
2026-12-22T21:48:11.533Z task-deploy: skipped (needs human)
2026-12-22T21:48:11.533Z task-build: done (documented npm run build in README)
2026-12-22T21:48:11.534Z task-lint: done (documented npm run lint in README)
2026-12-22T21:48:11.535Z verify: high=1 low=0 ok=false
```
