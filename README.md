# Dependency Night Watchman

An overnight repo patrol tool. While you sleep it checks whether your
README and your `package.json` scripts still agree, fixes the low-risk
documentation gaps itself, flags the rest for a human, and — if the plug
gets pulled mid-run — resumes from its checkpoint instead of starting over.

Zero dependencies. Node.js >= 20. No network calls.

## The five roles

| Role | File | Job |
| --- | --- | --- |
| Scout | `src/scout.js` | Extract `npm run <name>` / `npm test` / `npm start` from the README and compare with `package.json` scripts. Documented-but-missing = high risk; existing-but-undocumented = low risk. |
| Planner | `src/planner.js` | Turn findings into tasks, high risk first. High → `flag-for-human`, low → `suggest-readme-fix`. |
| Fixer | `src/fixer.js` | Apply only documentation fixes (idempotent README "## Scripts" entries). Never invents a script. |
| Verifier | `src/verifier.js` | Re-scan after fixes and report what still needs a human. |
| Reporter | `src/reporter.js` | Render the morning report: counts, per-task lines, timestamped log. |

State (`src/state.js`) is checkpointed after **every** task with an atomic
write-then-rename, so a killed process never leaves a torn state file.

## Run it

```bash
npm test                                   # node:test suite
node src/cli.js patrol .                   # patrol this repo
node src/cli.js patrol fixtures/target-a --state runs/state-a.json
node src/cli.js report --state runs/state-a.json
```

Rerunning `patrol` with the same `--state` file while tasks are pending
**resumes** the run. `--max-tasks <n>` stops after n tasks (used to prove
resume, and covered by a test).

## Night run (6h unattended)

`scripts/night-run.sh 6` runs real patrol cycles against rotating fixture
repos plus the test suite, writing timestamped evidence to `runs/<runId>/`.
With `OMEGA_BIN` set, each cycle is driven by an Omega agent turn on a
local Ollama model. See `docs/NIGHT-RUN-PLAN.md`.


## Night run — honest disclosure

We attempted the continuous 6-hour unattended run; the host VM restarted
roughly every 15 minutes and killed every attempt (44 starts, none reached
6 hours). We do not claim otherwise. Full timeline, raw-log pointers, and
what the repeated pull-the-plug restarts did prove:
[docs/NIGHT-RUN-DISCLOSURE.md](docs/NIGHT-RUN-DISCLOSURE.md).

## SonarQube

`sonar-project.properties` is in the repo root; setup steps are in
`docs/SONAR-PLAN.md`.

## AI tools disclosure

Built for the WeMakeDevs Night Shift hackathon. Tirion (local Ollama
model, free beta) was the intended primary code writer and was run
repeatedly against this project; on this machine the local model
(qwen3:1.7b / qwen2.5-coder:3b, 7.8 GiB RAM shared with other work) was too
slow and OOM-prone to complete files through Tirion's tool loop, so Muse
orchestrated the build, wrote the code to the same spec, ran the tests,
and kept the Tirion session logs as evidence. One file
(`src/summary.js`) was created by Tirion itself once memory freed up
(5m48s for 3 lines, brace fixed by Muse). Exact provenance, session
ids, and timings are in `BUILD-LOG.md` — nothing is dressed up. Agent
night runs are via Omega on a local Ollama model. No paid APIs, no cards.
- `npm run patrol`
- `npm run report`
