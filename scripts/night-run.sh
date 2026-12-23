#!/usr/bin/env bash
# Night-run wrapper: real patrol cycles with timestamped evidence.
# Usage: scripts/night-run.sh [hours]   (default 6)
# Each cycle patrols a rotating fixture (copied fresh so fixes are real work
# every cycle), runs the test suite, and appends to runs/<runId>/.
# If OMEGA_BIN is set, each cycle is driven through an Omega agent turn;
# otherwise the patrol CLI runs directly and that fact is logged honestly.
set -u
cd "$(dirname "$0")/.."
# systemd minimal PATH lacks npm (/opt/hatch-image/bin) -> test_exit=127; fix:
export PATH="/opt/hatch-image/bin:/usr/local/bin:/usr/bin:/bin:$PATH"
HOURS="${1:-6}"
RUN_ID="night-$(date +%Y%m%d-%H%M%S)"
RUN_DIR="runs/$RUN_ID"
mkdir -p "$RUN_DIR"
# Preflight (added 2026-12-22 morning check): Ollama was found down, and
# without OMEGA_BIN this would silently log omega=none for 6h, which does
# not meet the Omega requirement. Fail fast and loud instead of faking a run.
if [[ -z "${OMEGA_BIN:-}" || ! -x "${OMEGA_BIN:-}" ]]; then
  echo "$(date -Is) PREFLIGHT FAIL: OMEGA_BIN unset or not executable (${OMEGA_BIN:-none})" | tee -a "$RUN_DIR/wrapper.log"
  exit 2
fi
if ! curl -sf -m 5 http://127.0.0.1:11434/api/version >/dev/null; then
  echo "$(date -Is) PREFLIGHT FAIL: Ollama not reachable at 127.0.0.1:11434; start it first (OLLAMA_MODELS=../tools/ollama-models OLLAMA_MAX_LOADED_MODELS=1 OLLAMA_NUM_PARALLEL=1 ../tools/ollama/bin/ollama serve)" | tee -a "$RUN_DIR/wrapper.log"
  exit 3
fi
echo "$(date -Is) preflight ok: omega=$OMEGA_BIN ollama=$(curl -s -m 5 http://127.0.0.1:11434/api/version)" >> "$RUN_DIR/wrapper.log"
END=$(( $(date +%s) + HOURS * 3600 ))
echo "$(date -Is) start $RUN_ID hours=$HOURS omega=${OMEGA_BIN:-none}" | tee -a "$RUN_DIR/wrapper.log"
cycle=0
while [[ "$(date +%s)" -lt "$END" ]]; do
  cycle=$((cycle + 1))
  target="fixtures/target-a"; [[ $((cycle % 2)) -eq 0 ]] && target="fixtures/target-b"
  work="$RUN_DIR/work-$cycle"
  cp -r "$target" "$work"
  echo "$(date -Is) cycle $cycle target=$target" >> "$RUN_DIR/wrapper.log"
  if [[ -n "${OMEGA_BIN:-}" ]]; then
    # 2026-12-23 restart fix: the first run's cycle 1 never returned in ~3h
    # (small local model + skeptic review calls + growing session context),
    # then the VM was replaced and killed the run. --lean drops the skeptic
    # calls, a fresh session per cycle keeps context small, and a 25-minute
    # timeout guarantees the patrol fallback and later cycles still happen.
    # Timeouts are logged honestly in wrapper.log.
    timeout -k 30 1500 "$OMEGA_BIN" chat --backend ollama --model "${OMEGA_MODEL:-qwen3:1.7b}" \
      --workspace . --session "$RUN_ID-$cycle" --yolo --no-tui --lean \
      "Cycle $cycle: run node src/cli.js patrol $work --state $RUN_DIR/state-$cycle.json, then npm test. Append a one-line timestamped note to $RUN_DIR/cycles.md saying what changed and what needs a human." \
      >> "$RUN_DIR/omega.log" 2>&1 || { echo "$(date -Is) cycle $cycle omega failed or timed out (exit $?), patrol fallback, backing off 60s to avoid a fast spin loop" >> "$RUN_DIR/wrapper.log"; sleep 60; }
  fi
  # Patrol itself is idempotent/resumable; running it after Omega also
  # guarantees a checkpointed state file exists for every cycle.
  node src/cli.js patrol "$work" --state "$RUN_DIR/state-$cycle.json" >> "$RUN_DIR/log.jsonl" 2>&1
  npm test >> "$RUN_DIR/test.log" 2>&1; test_exit=$?
  echo "$(date -Is) cycle $cycle done test_exit=$test_exit" >> "$RUN_DIR/wrapper.log"
done
node src/cli.js report --state "$RUN_DIR/state-$cycle.json" > "$RUN_DIR/morning-report.md" 2>/dev/null || true
echo "$(date -Is) end $RUN_ID cycles=$cycle" | tee -a "$RUN_DIR/wrapper.log"
