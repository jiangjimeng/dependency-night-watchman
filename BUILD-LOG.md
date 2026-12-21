# Build log — honest provenance

Spec: `TIRION-PROMPT.md` in the contest workspace (Dependency Night
Watchman, five roles, zero dependencies, node:test).

## Tirion attempts (local Ollama, free, offline)

All runs: Tirion 0.5.0.983, `TIRION_OFFLINE=1`, Ollama on 127.0.0.1:11434.

Earlier sessions (2026-12-21 afternoon):
- qwen2.5-coder:3b: emitted tool calls as JSON text only, Tirion could not
  execute them; 15m07s, 0 tool calls, no files.
- qwen3:4b: tool calling works but OOM (KV cache + weights over the 6 GiB
  shared-memory cap at num_ctx 16384–24576).
- qwen3:1.7b session `sess_19fdb8cae3142d8e`: 1 grep tool call in 15m45s,
  no files; generation ~0.55 tok/s under memory pressure.

This session (2026-12-21 evening, num_ctx lowered to 16384, short
`--instructions-file`, reasoning off):
- `sess_80bc681d16505b74`: create `src/planner.js` via write_file —
  cancelled at 8m42s timeout, 0 tool calls, no file.
- `sess_6a96e25b94e50cd8`: same task with `--allow-tool write_file` and the
  exact code in the prompt — cancelled at 7m03s, 0 tool calls, no file.
- `sess_e96abfafa102f2f4`: text-only output (`--deny-tool '*'`) of a small
  `summarize()` module — cancelled at 5m10s, no output.
- `sess_1d846fbc0a867258`: after other work freed memory (5.9 GiB
  available), create `src/summary.js` via write_file — **succeeded in
  5m48s, 1 tool call, 6,918 input / 142 output tokens**. The model dropped
  a closing brace (syntax error); Muse fixed the brace, formatted the
  file, wired it into the reporter, and added a test. This is the one
  Tirion-authored file in the tree, and it took ~6 minutes for 3 lines.

Root cause: Tirion sends a large system/tool-catalog prompt; on this
1.5-CPU / 7.8 GiB box shared with other work, prompt evaluation for the
local 1.7B model alone exceeds several minutes per turn.

## Who wrote what

- Muse wrote the project code and tests to the spec above, ran
  `npm test` (6/6 pass), and verified patrol + resume + report end to end.
- Tirion session logs are kept in the contest workspace `logs/`
  (tirion-build-*.log) as evidence of the attempts; no Tirion output is
  claimed as code unless a file below says so.
- Omega (agent runner for the night run) is wired in
  `scripts/night-run.sh`; the 6h run itself has not happened yet at the
  time of writing and its logs will be committed under `runs/` when real.

No paid APIs, no cards, no fake logs.
